<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreatorWorkspacePostsTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->category = Category::factory()->create(['name' => 'Technology']);
    }

    public function test_me_posts_returns_only_authenticated_users_posts(): void
    {
        $creator = User::factory()->create();
        $other = User::factory()->create();

        $mine = Post::factory()->published()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
            'title' => 'Mine published',
        ]);

        $draft = Post::factory()->draft()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
            'title' => 'Mine draft',
        ]);

        Post::factory()->published()->create([
            'user_id' => $other->id,
            'category_id' => $this->category->id,
            'title' => 'Other post',
        ]);

        $response = $this->actingAsApi($creator)->getJson('/api/me/posts');

        $response->assertOk();
        $response->assertJsonCount(2);
        $ids = collect($response->json())->pluck('id')->all();
        $this->assertEqualsCanonicalizing([$mine->id, $draft->id], $ids);
    }

    public function test_authenticated_non_admin_index_is_scoped_to_owner(): void
    {
        $creator = User::factory()->create();
        $other = User::factory()->create();

        Post::factory()->published()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
        ]);
        Post::factory()->published()->create([
            'user_id' => $other->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->actingAsApi($creator)->getJson('/api/posts');

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.user_id', $creator->id);
    }

    public function test_admin_index_without_mine_excludes_other_users_drafts(): void
    {
        $admin = User::factory()->admin()->create();
        $creator = User::factory()->create();

        $adminPublished = Post::factory()->published()->create([
            'user_id' => $admin->id,
            'category_id' => $this->category->id,
        ]);
        $creatorPublished = Post::factory()->published()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
        ]);
        Post::factory()->draft()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->actingAsApi($admin)
            ->getJson('/api/posts')
            ->assertOk()
            ->assertJsonCount(2);

        $ids = collect($response->json())->pluck('id')->all();
        $this->assertEqualsCanonicalizing([$adminPublished->id, $creatorPublished->id], $ids);
    }

    public function test_mine_query_scopes_admin_to_own_posts(): void
    {
        $admin = User::factory()->admin()->create();
        $creator = User::factory()->create();

        $mine = Post::factory()->published()->create([
            'user_id' => $admin->id,
            'category_id' => $this->category->id,
        ]);
        Post::factory()->published()->create([
            'user_id' => $creator->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->actingAsApi($admin)->getJson('/api/posts?mine=1');

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.id', $mine->id);
    }
}
