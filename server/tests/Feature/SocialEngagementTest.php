<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SocialEngagementTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->category = Category::factory()->create(['name' => 'Technology']);
    }

    public function test_public_can_read_comments_on_published_post(): void
    {
        $author = User::factory()->create();
        $commenter = User::factory()->create(['name' => 'Reader One']);
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($commenter)->postJson('/api/comments', [
            'content' => 'Great write-up.',
            'post_id' => $post->id,
        ])->assertCreated();

        $this->getJson("/api/posts/{$post->id}/comments")
            ->assertOk()
            ->assertJsonFragment([
                'content' => 'Great write-up.',
            ]);
    }

    public function test_authenticated_user_can_like_and_unlike_published_post(): void
    {
        $author = User::factory()->create();
        $reader = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);

        $create = $this->actingAsApi($reader)->postJson('/api/likes', [
            'post_id' => $post->id,
        ]);

        $create->assertCreated();
        $likeId = $create->json('id');

        $this->actingAsApi($reader)
            ->postJson('/api/likes', ['post_id' => $post->id])
            ->assertStatus(422);

        $this->actingAsApi($reader)
            ->deleteJson("/api/likes/{$likeId}")
            ->assertNoContent();

        $this->assertDatabaseMissing('likes', ['id' => $likeId]);
    }

    public function test_cannot_comment_or_like_draft_posts(): void
    {
        $author = User::factory()->create();
        $reader = User::factory()->create();
        $draft = Post::factory()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
            'status' => 'draft',
        ]);

        $this->actingAsApi($reader)->postJson('/api/comments', [
            'content' => 'Should fail',
            'post_id' => $draft->id,
        ])->assertStatus(422);

        $this->actingAsApi($reader)->postJson('/api/likes', [
            'post_id' => $draft->id,
        ])->assertStatus(422);

        $this->assertDatabaseCount('comments', 0);
        $this->assertDatabaseCount('likes', 0);
    }

    public function test_anonymous_cannot_create_comment_or_like(): void
    {
        $author = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);

        $this->postJson('/api/comments', [
            'content' => 'Nope',
            'post_id' => $post->id,
        ])->assertUnauthorized();

        $this->postJson('/api/likes', [
            'post_id' => $post->id,
        ])->assertUnauthorized();
    }
}
