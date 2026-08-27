<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminModerationTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->category = Category::factory()->create(['name' => 'Technology']);
    }

    public function test_non_admin_cannot_access_admin_routes(): void
    {
        $user = User::factory()->create();

        $this->actingAsApi($user)
            ->getJson('/api/admin/posts')
            ->assertForbidden();

        $this->actingAsApi($user)
            ->getJson('/api/admin/users')
            ->assertForbidden();
    }

    public function test_admin_can_list_all_posts_via_admin_endpoint(): void
    {
        $admin = User::factory()->admin()->create();
        $author = User::factory()->create();

        Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
            'title' => 'Author post',
        ]);
        Post::factory()->create([
            'user_id' => $admin->id,
            'category_id' => $this->category->id,
            'status' => 'draft',
            'title' => 'Admin draft',
        ]);

        $response = $this->actingAsApi($admin)->getJson('/api/admin/posts');

        $response->assertOk();
        $this->assertCount(2, $response->json());
    }

    public function test_admin_can_delete_any_comment_via_admin_route(): void
    {
        $admin = User::factory()->admin()->create();
        $author = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);
        $comment = Comment::factory()->create([
            'user_id' => $author->id,
            'post_id' => $post->id,
            'content' => 'Spam content',
        ]);

        $this->actingAsApi($admin)
            ->deleteJson("/api/admin/comments/{$comment->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('comments', ['id' => $comment->id]);
    }

    public function test_admin_can_restrict_user_and_block_login(): void
    {
        $admin = User::factory()->admin()->create();
        $target = User::factory()->create([
            'email' => 'restricted@example.com',
            'password' => 'password',
        ]);

        $this->actingAsApi($admin)
            ->patchJson("/api/admin/users/{$target->id}/restrict", [
                'is_restricted' => true,
            ])
            ->assertOk()
            ->assertJsonPath('is_restricted', true);

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'is_restricted' => true,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'restricted@example.com',
            'password' => 'password',
        ])->assertForbidden();
    }

    public function test_restricted_user_cannot_mutate(): void
    {
        $restricted = User::factory()->restricted()->create();

        $this->actingAsApi($restricted)
            ->postJson('/api/posts', [
                'title' => 'Blocked post title here',
                'content' => str_repeat('word ', 20),
                'status' => 'draft',
                'category_id' => $this->category->id,
            ])
            ->assertForbidden();
    }

    public function test_admin_cannot_restrict_another_admin(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAsApi($admin)
            ->patchJson("/api/admin/users/{$otherAdmin->id}/restrict", [
                'is_restricted' => true,
            ])
            ->assertStatus(422);
    }

    private function actingAsApi(User $user)
    {
        Sanctum::actingAs($user);

        return $this;
    }
}
