<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\PostEditHistory;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Wipes all application data and seeds a small demo dataset:
 * 1 admin + 2 regular users, each regular user owning 3-4 published posts.
 *
 * Intended to be run via `php artisan db:seed --class=DemoResetSeeder`
 * (the reset-db.sh script runs migrate:fresh first).
 */
class DemoResetSeeder extends Seeder
{
    public function run(): void
    {
        $this->wipe();

        $admin = User::factory()->admin()->create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
        ]);

        $authors = collect([
            User::factory()->create([
                'name' => 'Alice Writer',
                'email' => 'alice@example.com',
                'password' => Hash::make('password'),
            ]),
            User::factory()->create([
                'name' => 'Bob Author',
                'email' => 'bob@example.com',
                'password' => Hash::make('password'),
            ]),
        ]);

        $categories = collect([
            'Technology',
            'Science',
            'Travel',
            'Food & Cooking',
            'Health & Fitness',
            'Business',
        ])->map(fn (string $name) => Category::firstOrCreate(['name' => $name]));

        $tags = collect([
            'laravel',
            'php',
            'javascript',
            'react',
            'tutorial',
            'tips',
            'news',
            'review',
            'productivity',
            'design',
        ])->map(fn (string $name) => Tag::firstOrCreate(['name' => $name]));

        foreach ($authors as $author) {
            $postCount = fake()->numberBetween(3, 4);

            $posts = Post::factory($postCount)
                ->published()
                ->for($author)
                ->recycle($categories)
                ->create();

            $posts->each(function (Post $post) use ($tags) {
                $post->tags()->sync(
                    $tags->random(fake()->numberBetween(2, 4))->pluck('id')->all()
                );
            });
        }

        // Sprinkle a few comments and likes so the demo isn't empty.
        $allUsers = collect([$admin])->merge($authors);
        Post::query()->published()->each(function (Post $post) use ($allUsers) {
            Comment::factory(fake()->numberBetween(1, 4))
                ->recycle($allUsers)
                ->create(['post_id' => $post->id]);

            foreach ($allUsers->random(fake()->numberBetween(1, 3)) as $liker) {
                Like::firstOrCreate([
                    'user_id' => $liker->id,
                    'post_id' => $post->id,
                ]);
            }
        });

        $this->command?->info(sprintf(
            'Demo reset complete: %d users (%d admin), %d categories, %d tags, %d posts (%d published), %d comments, %d likes',
            User::count(),
            User::where('role', User::ROLE_ADMIN)->count(),
            Category::count(),
            Tag::count(),
            Post::count(),
            Post::query()->published()->count(),
            Comment::count(),
            Like::count(),
        ));
    }

    /**
     * Delete all rows so the seeder is safe to run on a non-empty database.
     * Order respects foreign keys.
     */
    private function wipe(): void
    {
        DB::table('post_tag')->delete();
        PostEditHistory::query()->delete();
        Comment::query()->delete();
        Like::query()->delete();
        Post::query()->delete();
        User::query()->delete();
        Category::query()->delete();
        Tag::query()->delete();
        DB::table('personal_access_tokens')->delete();
    }
}
