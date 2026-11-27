<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostFilteringAndPublishTest extends TestCase
{
    use RefreshDatabase;

    public function test_store_honors_published_status_and_defaults_to_draft(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create(['name' => 'Essays']);

        $published = $this->actingAsApi($user)->postJson('/api/posts', [
            'title' => 'Direct Publish',
            'content' => str_repeat('word ', 25),
            'status' => Post::STATUS_PUBLISHED,
            'category_id' => $category->id,
        ]);

        $published->assertCreated();
        $published->assertJsonPath('status', Post::STATUS_PUBLISHED);

        $draft = $this->actingAsApi($user)->postJson('/api/posts', [
            'title' => 'Default Draft',
            'content' => str_repeat('word ', 25),
            'category_id' => $category->id,
        ]);

        $draft->assertCreated();
        $draft->assertJsonPath('status', Post::STATUS_DRAFT);
    }

    public function test_store_rejects_invalid_featured_image_url(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create();

        $this->actingAsApi($user)->postJson('/api/posts', [
            'title' => 'Bad Image',
            'content' => str_repeat('word ', 25),
            'category_id' => $category->id,
            'featured_image_url' => 'not-a-valid-url',
        ])->assertUnprocessable()->assertJsonValidationErrors('featured_image_url');
    }

    public function test_public_index_supports_search_filter_sort_and_pagination(): void
    {
        $author = User::factory()->create();
        $philosophy = Category::factory()->create(['name' => 'Philosophy']);
        $design = Category::factory()->create(['name' => 'Design']);
        $tag = Tag::factory()->create(['name' => 'solitude']);

        $matchA = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $philosophy->id,
            'title' => 'Alpha Solitude',
            'content' => 'Quiet study of monastic architecture.',
        ]);
        $matchA->tags()->sync([$tag->id]);

        $matchB = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $philosophy->id,
            'title' => 'Zeta Solitude',
            'content' => 'Another reflection on quiet spaces.',
        ]);
        $matchB->tags()->sync([$tag->id]);

        Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $design->id,
            'title' => 'Unrelated Design Post',
            'content' => 'Typography and grids.',
        ]);

        $response = $this->getJson('/api/posts?scope=public&q=solitude&category=Philosophy&tag=solitude&sort=title&per_page=1');

        $response->assertOk();
        $response->assertJsonPath('total', 2);
        $response->assertJsonPath('per_page', 1);
        $response->assertJsonPath('data.0.id', $matchA->id);
    }
}
