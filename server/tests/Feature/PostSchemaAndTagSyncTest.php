<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PostSchemaAndTagSyncTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->category = Category::create(['name' => 'Technology']);
    }

    public function test_creating_a_post_with_tag_ids_persists_pivot_rows(): void
    {
        $tags = Tag::factory()->count(2)->create();

        $response = $this->actingAsApiUser()->postJson('/api/posts', [
            'title' => 'Tagged post',
            'content' => $this->words(40),
            'status' => Post::STATUS_PUBLISHED,
            'category_id' => $this->category->id,
            'tag_ids' => $tags->pluck('id')->all(),
            'featured_image_url' => 'https://picsum.photos/seed/phase2/1200/630',
        ]);

        $response->assertCreated();
        $response->assertJsonPath('featured_image_url', 'https://picsum.photos/seed/phase2/1200/630');
        $response->assertJsonCount(2, 'tags');

        $this->assertDatabaseCount('post_tag', 2);
        $this->assertEqualsCanonicalizing(
            $tags->pluck('id')->all(),
            $response->json('tags.*.id')
        );
    }

    public function test_updating_a_post_replaces_tag_associations_via_sync(): void
    {
        $originalTags = Tag::factory()->count(2)->create();
        $replacement = Tag::factory()->create();

        $post = Post::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);
        $post->tags()->sync($originalTags->pluck('id')->all());

        $response = $this->actingAsApiUser()->patchJson("/api/posts/{$post->id}", [
            'tag_ids' => [$replacement->id],
        ]);

        $response->assertOk();
        $response->assertJsonCount(1, 'tags');
        $response->assertJsonPath('tags.0.id', $replacement->id);

        $this->assertDatabaseCount('post_tag', 1);
        $this->assertDatabaseHas('post_tag', [
            'post_id' => $post->id,
            'tag_id' => $replacement->id,
        ]);
    }

    public function test_updating_a_post_without_tag_ids_leaves_existing_tags(): void
    {
        $tag = Tag::factory()->create();
        $post = Post::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);
        $post->tags()->sync([$tag->id]);

        $response = $this->actingAsApiUser()->patchJson("/api/posts/{$post->id}", [
            'title' => 'Retitled post',
        ]);

        $response->assertOk();
        $response->assertJsonPath('title', 'Retitled post');
        $response->assertJsonCount(1, 'tags');
        $response->assertJsonPath('tags.0.id', $tag->id);
    }

    public function test_invalid_tag_ids_are_rejected(): void
    {
        $response = $this->actingAsApiUser()->postJson('/api/posts', [
            'title' => 'Invalid tags',
            'content' => $this->words(20),
            'category_id' => $this->category->id,
            'tag_ids' => [999],
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors('tag_ids.0');
        $this->assertDatabaseCount('posts', 0);
    }

    public function test_invalid_status_values_are_rejected(): void
    {
        $response = $this->actingAsApiUser()->postJson('/api/posts', [
            'title' => 'Bad status',
            'content' => $this->words(20),
            'category_id' => $this->category->id,
            'status' => 'invalid_status',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors('status');
    }

    public function test_read_time_minutes_is_populated_when_omitted(): void
    {
        $content = $this->words(250);

        $response = $this->actingAsApiUser()->postJson('/api/posts', [
            'title' => 'Long read',
            'content' => $content,
            'category_id' => $this->category->id,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('read_time_minutes', 2);
        $this->assertSame(2, Post::computeReadTimeMinutes($content));
    }

    public function test_client_supplied_read_time_minutes_is_respected(): void
    {
        $response = $this->actingAsApiUser()->postJson('/api/posts', [
            'title' => 'Timed post',
            'content' => $this->words(40),
            'category_id' => $this->category->id,
            'read_time_minutes' => 8,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('read_time_minutes', 8);
    }

    public function test_public_post_payload_includes_schema_fields_and_tags(): void
    {
        $tag = Tag::factory()->create(['name' => 'laravel']);
        $post = Post::factory()->published()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'featured_image_url' => 'https://picsum.photos/seed/public/1200/630',
            'read_time_minutes' => 5,
        ]);
        $post->tags()->sync([$tag->id]);

        $response = $this->getJson("/api/posts/{$post->id}");

        $response->assertOk();
        $response->assertJsonPath('featured_image_url', 'https://picsum.photos/seed/public/1200/630');
        $response->assertJsonPath('read_time_minutes', 5);
        $response->assertJsonPath('tags.0.name', 'laravel');
    }

    public function test_database_rejects_invalid_status_when_check_constraint_exists(): void
    {
        if (! in_array(DB::getDriverName(), ['pgsql', 'mysql'], true)) {
            $this->markTestSkipped('Status check constraint is applied on PostgreSQL and MySQL.');
        }

        $this->expectException(QueryException::class);

        DB::table('posts')->insert([
            'title' => 'Constraint check',
            'content' => 'Body',
            'status' => 'archived',
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function actingAsApiUser()
    {
        $token = $this->user->createToken('api-token')->plainTextToken;

        return $this->withToken($token);
    }

    private function words(int $count): string
    {
        return implode(' ', array_fill(0, $count, 'word'));
    }
}
