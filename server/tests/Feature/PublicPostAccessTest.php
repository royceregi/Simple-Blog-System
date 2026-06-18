<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicPostAccessTest extends TestCase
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

    public function test_unauthenticated_index_returns_only_published_posts(): void
    {
        $published = Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->getJson('/api/posts');

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.id', $published->id);
        $response->assertJsonPath('0.status', Post::STATUS_PUBLISHED);
    }

    public function test_unauthenticated_show_returns_published_post(): void
    {
        $published = Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->getJson("/api/posts/{$published->id}");

        $response->assertOk();
        $response->assertJsonPath('id', $published->id);
    }

    public function test_unauthenticated_show_returns_not_found_for_draft_post(): void
    {
        $draft = Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->getJson("/api/posts/{$draft->id}");

        $response->assertNotFound();
    }

    public function test_unauthenticated_post_creation_returns_unauthorized(): void
    {
        $response = $this->postJson('/api/posts', [
            'title' => 'New post',
            'content' => 'Body',
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $response->assertUnauthorized();
    }

    public function test_authenticated_index_returns_all_posts(): void
    {
        Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $token = $this->user->createToken('api-token')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/posts');

        $response->assertOk();
        $response->assertJsonCount(2);
    }

    public function test_authenticated_show_returns_draft_post(): void
    {
        $draft = Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $token = $this->user->createToken('api-token')->plainTextToken;

        $response = $this->withToken($token)->getJson("/api/posts/{$draft->id}");

        $response->assertOk();
        $response->assertJsonPath('id', $draft->id);
        $response->assertJsonPath('status', Post::STATUS_DRAFT);
    }

    public function test_authenticated_index_with_public_scope_returns_only_published_posts(): void
    {
        Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $token = $this->user->createToken('api-token')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/posts?scope=public');

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.status', Post::STATUS_PUBLISHED);
    }

    public function test_unauthenticated_category_and_tag_reads_are_public(): void
    {
        $categoryResponse = $this->getJson('/api/categories');
        $categoryResponse->assertOk();
        $categoryResponse->assertJsonPath('0.name', 'Technology');

        $tag = Tag::create(['name' => 'Laravel']);

        $tagResponse = $this->getJson('/api/tags');
        $tagResponse->assertOk();
        $tagResponse->assertJsonPath('0.id', $tag->id);
    }

    public function test_unauthenticated_can_read_comments_for_published_post(): void
    {
        $post = Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $comment = Comment::create([
            'content' => 'Great read!',
            'user_id' => $this->user->id,
            'post_id' => $post->id,
        ]);

        $response = $this->getJson("/api/posts/{$post->id}/comments");

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.id', $comment->id);
        $response->assertJsonPath('0.content', 'Great read!');
    }

    public function test_unauthenticated_cannot_read_comments_for_draft_post(): void
    {
        $post = Post::create([
            'title' => 'Draft post',
            'content' => 'Hidden content',
            'status' => Post::STATUS_DRAFT,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $response = $this->getJson("/api/posts/{$post->id}/comments");

        $response->assertNotFound();
    }

    public function test_unauthenticated_can_read_likes_for_published_post(): void
    {
        $post = Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $like = Like::create([
            'user_id' => $this->user->id,
            'post_id' => $post->id,
        ]);

        $response = $this->getJson("/api/posts/{$post->id}/likes");

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonPath('0.id', $like->id);
    }

    public function test_unauthenticated_comment_and_like_mutations_return_unauthorized(): void
    {
        $post = Post::create([
            'title' => 'Published post',
            'content' => 'Public content',
            'status' => Post::STATUS_PUBLISHED,
            'user_id' => $this->user->id,
            'category_id' => $this->category->id,
        ]);

        $this->postJson('/api/comments', [
            'content' => 'Hello',
            'user_id' => $this->user->id,
            'post_id' => $post->id,
        ])->assertUnauthorized();

        $this->postJson('/api/likes', [
            'user_id' => $this->user->id,
            'post_id' => $post->id,
        ])->assertUnauthorized();
    }
}
