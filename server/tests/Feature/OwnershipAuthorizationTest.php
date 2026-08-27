<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OwnershipAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->category = Category::factory()->create(['name' => 'Technology']);
    }

    public function test_creator_cannot_update_another_creators_post(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->actingAsApi($intruder)->patchJson("/api/posts/{$post->id}", [
            'title' => 'Hijacked title',
        ]);

        $response->assertForbidden();
        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => $post->title,
        ]);
    }

    public function test_creator_cannot_delete_another_creators_post(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($intruder)
            ->deleteJson("/api/posts/{$post->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('posts', ['id' => $post->id]);
    }

    public function test_admin_can_delete_any_post(): void
    {
        $owner = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($admin)
            ->deleteJson("/api/posts/{$post->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    public function test_admin_can_update_any_post(): void
    {
        $owner = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($admin)
            ->patchJson("/api/posts/{$post->id}", ['title' => 'Admin edit'])
            ->assertOk()
            ->assertJsonPath('title', 'Admin edit');
    }

    public function test_owner_can_update_own_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->draft()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($owner)
            ->patchJson("/api/posts/{$post->id}", ['title' => 'My edit'])
            ->assertOk()
            ->assertJsonPath('title', 'My edit');
    }

    public function test_non_owner_cannot_view_draft_post(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $draft = Post::factory()->draft()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($intruder)
            ->getJson("/api/posts/{$draft->id}")
            ->assertForbidden();
    }

    public function test_owner_can_view_own_draft_post(): void
    {
        $owner = User::factory()->create();
        $draft = Post::factory()->draft()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($owner)
            ->getJson("/api/posts/{$draft->id}")
            ->assertOk()
            ->assertJsonPath('status', Post::STATUS_DRAFT);
    }

    public function test_admin_can_view_any_draft_post(): void
    {
        $owner = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $draft = Post::factory()->draft()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($admin)
            ->getJson("/api/posts/{$draft->id}")
            ->assertOk()
            ->assertJsonPath('id', $draft->id);
    }

    public function test_anonymous_user_can_view_published_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->getJson("/api/posts/{$post->id}")
            ->assertOk()
            ->assertJsonPath('id', $post->id);
    }

    public function test_anonymous_user_gets_not_found_for_draft_post(): void
    {
        $owner = User::factory()->create();
        $draft = Post::factory()->draft()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->getJson("/api/posts/{$draft->id}")->assertNotFound();
    }

    public function test_store_ignores_client_supplied_user_id(): void
    {
        $creator = User::factory()->create();
        $other = User::factory()->create();

        $response = $this->actingAsApi($creator)->postJson('/api/posts', [
            'title' => 'Owned by token user',
            'content' => 'Body content for ownership check.',
            'category_id' => $this->category->id,
            'user_id' => $other->id,
            'status' => Post::STATUS_PUBLISHED,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('user_id', $creator->id);
        $this->assertDatabaseHas('posts', [
            'id' => $response->json('id'),
            'user_id' => $creator->id,
        ]);
    }

    public function test_non_admin_cannot_create_category(): void
    {
        $user = User::factory()->create();

        $this->actingAsApi($user)
            ->postJson('/api/categories', ['name' => 'Blocked'])
            ->assertForbidden();
    }

    public function test_admin_can_create_category(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAsApi($admin)
            ->postJson('/api/categories', ['name' => 'Allowed'])
            ->assertCreated()
            ->assertJsonPath('name', 'Allowed');
    }

    public function test_non_admin_cannot_create_tag(): void
    {
        $user = User::factory()->create();

        $this->actingAsApi($user)
            ->postJson('/api/tags', ['name' => 'blocked-tag'])
            ->assertForbidden();
    }

    public function test_user_cannot_delete_another_users_comment(): void
    {
        $author = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);
        $comment = Comment::factory()->create([
            'user_id' => $author->id,
            'post_id' => $post->id,
        ]);

        $this->actingAsApi($intruder)
            ->deleteJson("/api/comments/{$comment->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('comments', ['id' => $comment->id]);
    }

    public function test_admin_can_delete_any_comment(): void
    {
        $author = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $this->category->id,
        ]);
        $comment = Comment::factory()->create([
            'user_id' => $author->id,
            'post_id' => $post->id,
        ]);

        $this->actingAsApi($admin)
            ->deleteJson("/api/comments/{$comment->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('comments', ['id' => $comment->id]);
    }

    public function test_user_cannot_delete_another_users_like(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);
        $like = Like::factory()->create([
            'user_id' => $owner->id,
            'post_id' => $post->id,
        ]);

        $this->actingAsApi($intruder)
            ->deleteJson("/api/likes/{$like->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('likes', ['id' => $like->id]);
    }

    public function test_moderator_cannot_delete_another_users_post(): void
    {
        $owner = User::factory()->create();
        $moderator = User::factory()->moderator()->create();
        $post = Post::factory()->published()->create([
            'user_id' => $owner->id,
            'category_id' => $this->category->id,
        ]);

        $this->actingAsApi($moderator)
            ->deleteJson("/api/posts/{$post->id}")
            ->assertForbidden();
    }

    private function actingAsApi(User $user)
    {
        return $this->withToken($user->createToken('api-token')->plainTextToken);
    }
}
