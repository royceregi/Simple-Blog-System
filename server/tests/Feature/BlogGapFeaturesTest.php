<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogGapFeaturesTest extends TestCase
{
    use RefreshDatabase;

    public function test_username_registration_login_and_password_reset(): void
    {
        $register = $this->postJson('/api/auth/register', [
            'name' => 'Ada Lovelace',
            'username' => 'adalovelace',
            'email' => 'ada@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $register->assertCreated();
        $register->assertJsonPath('user.username', 'adalovelace');

        // Login with username
        $this->postJson('/api/auth/login', [
            'login' => 'adalovelace',
            'password' => 'secret123',
        ])->assertOk()->assertJsonPath('user.email', 'ada@example.com');

        // Forgot & reset password
        $forgot = $this->postJson('/api/auth/forgot-password', [
            'email' => 'ada@example.com',
        ])->assertOk();

        $token = $forgot->json('reset_token');
        $this->assertNotEmpty($token);

        $this->postJson('/api/auth/reset-password', [
            'email' => 'ada@example.com',
            'token' => $token,
            'password' => 'newpass123',
            'password_confirmation' => 'newpass123',
        ])->assertOk();

        $this->postJson('/api/auth/login', [
            'login' => 'adalovelace',
            'password' => 'newpass123',
        ])->assertOk();
    }

    public function test_profile_extended_fields_and_account_deletion(): void
    {
        $user = User::factory()->create();

        $this->actingAsApi($user)
            ->patchJson("/api/users/{$user->id}", [
                'bio' => 'Systems writer',
                'website' => 'https://example.com',
                'location' => 'London',
            ])
            ->assertOk()
            ->assertJsonPath('bio', 'Systems writer')
            ->assertJsonPath('location', 'London');

        $this->actingAsApi($user)
            ->deleteJson("/api/users/{$user->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_post_slug_views_comments_disabled_and_replies(): void
    {
        $author = User::factory()->create();
        $reader = User::factory()->create();
        $category = Category::factory()->create();

        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $category->id,
            'title' => 'Slugged Essay Title',
            'comments_enabled' => true,
        ]);

        $this->getJson("/api/posts/{$post->slug}")
            ->assertOk()
            ->assertJsonPath('id', $post->id)
            ->assertJsonPath('views_count', 1);

        $parent = $this->actingAsApi($reader)->postJson('/api/comments', [
            'post_id' => $post->id,
            'content' => 'Top-level comment',
        ])->assertCreated();

        $this->actingAsApi($author)->postJson('/api/comments', [
            'post_id' => $post->id,
            'parent_id' => $parent->json('id'),
            'content' => 'Nested reply',
        ])->assertCreated();

        $this->actingAsApi($reader)
            ->getJson('/api/me/comments')
            ->assertOk()
            ->assertJsonCount(1);

        $post->update(['comments_enabled' => false]);

        $this->actingAsApi($reader)->postJson('/api/comments', [
            'post_id' => $post->id,
            'content' => 'Blocked comment',
        ])->assertUnprocessable();
    }

    public function test_bookmarks_follows_reports_settings_and_contact(): void
    {
        $admin = User::factory()->admin()->create();
        $author = User::factory()->create();
        $reader = User::factory()->create();
        $category = Category::factory()->create();

        $post = Post::factory()->published()->create([
            'user_id' => $author->id,
            'category_id' => $category->id,
        ]);

        // Bookmarks
        $this->actingAsApi($reader)
            ->postJson('/api/bookmarks', ['post_id' => $post->id])
            ->assertCreated();

        $this->actingAsApi($reader)
            ->getJson('/api/me/bookmarks')
            ->assertOk()
            ->assertJsonCount(1);

        $this->actingAsApi($reader)
            ->deleteJson("/api/bookmarks/{$post->id}")
            ->assertNoContent();

        // Follows
        $this->actingAsApi($reader)
            ->postJson("/api/users/{$author->id}/follow")
            ->assertCreated();

        $this->actingAsApi($reader)
            ->getJson('/api/me/follows')
            ->assertOk()
            ->assertJsonCount(1);

        $this->actingAsApi($reader)
            ->deleteJson("/api/users/{$author->id}/follow")
            ->assertNoContent();

        // Reports
        $report = $this->actingAsApi($reader)
            ->postJson('/api/reports', [
                'post_id' => $post->id,
                'reason' => 'Misleading citation',
            ])
            ->assertCreated();

        $this->actingAsApi($admin)
            ->getJson('/api/admin/reports')
            ->assertOk()
            ->assertJsonCount(1);

        $this->actingAsApi($admin)
            ->patchJson('/api/admin/reports/'.$report->json('id'), [
                'status' => 'resolved',
            ])
            ->assertOk()
            ->assertJsonPath('status', 'resolved');

        // Settings & Contact
        $this->actingAsApi($admin)
            ->patchJson('/api/admin/settings', [
                'site_name' => 'Loreva Press',
            ])
            ->assertOk()
            ->assertJsonPath('site_name', 'Loreva Press');

        $this->postJson('/api/contact', [
            'name' => 'Visitor',
            'email' => 'visitor@example.com',
            'subject' => 'Question',
            'message' => 'Hello, I have a question about submitting an essay.',
        ])->assertCreated();
    }
}
