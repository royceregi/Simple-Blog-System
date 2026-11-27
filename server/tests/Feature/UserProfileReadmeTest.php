<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserProfileReadmeTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_own_profile_readme_and_visitors_can_read_it(): void
    {
        $author = User::factory()->create(['name' => 'Jane Doe']);

        $markdown = "## About Me\n\nI write about **systems** and _editorial design_.";

        $this->actingAsApi($author)
            ->patchJson("/api/users/{$author->id}", [
                'readme' => $markdown,
            ])
            ->assertOk()
            ->assertJsonPath('readme', $markdown);

        $this->getJson("/api/users/{$author->id}")
            ->assertOk()
            ->assertJsonPath('readme', $markdown);
    }

    public function test_user_cannot_update_another_users_profile_readme(): void
    {
        $author = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAsApi($other)
            ->patchJson("/api/users/{$author->id}", [
                'readme' => 'Unauthorized edit',
            ])
            ->assertForbidden();
    }
}
