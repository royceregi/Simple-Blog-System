<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BlogDataSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]
        );

        $moderator = User::firstOrCreate(
            ['email' => 'moderator@example.com'],
            [
                'name' => 'Moderator',
                'password' => Hash::make('password'),
                'role' => 'moderator',
            ]
        );

        $testUser = User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
                'role' => 'user',
            ]
        );

        $authors = User::query()->where('role', 'user')->whereNot('id', $testUser->id)->get();
        if ($authors->count() < 15) {
            $authors = $authors->merge(
                User::factory(15 - $authors->count())->create(['role' => 'user'])
            );
        }

        $users = collect([$admin, $moderator, $testUser])->merge($authors);

        $categoryNames = [
            'Technology',
            'Lifestyle',
            'Travel',
            'Food & Cooking',
            'Health & Fitness',
            'Business',
            'Science',
            'Arts & Culture',
            'Education',
            'Sports',
        ];

        $categories = collect($categoryNames)->map(
            fn (string $name) => Category::firstOrCreate(['name' => $name])
        );

        $tagNames = [
            'laravel',
            'php',
            'javascript',
            'react',
            'api',
            'tutorial',
            'tips',
            'news',
            'review',
            'opinion',
            'beginner',
            'advanced',
            'productivity',
            'design',
            'devops',
            'security',
            'database',
            'mobile',
            'cloud',
            'opensource',
        ];

        $tags = collect($tagNames)->map(
            fn (string $name) => Tag::firstOrCreate(['name' => $name])
        );

        $publishedTarget = 40;
        $draftTarget = 10;

        $publishedCount = Post::query()->published()->count();
        if ($publishedCount < $publishedTarget) {
            Post::factory($publishedTarget - $publishedCount)
                ->published()
                ->recycle($authors->merge([$testUser, $moderator]))
                ->recycle($categories)
                ->create();
        }

        $draftCount = Post::query()->where('status', Post::STATUS_DRAFT)->count();
        if ($draftCount < $draftTarget) {
            Post::factory($draftTarget - $draftCount)
                ->draft()
                ->recycle($authors->merge([$testUser]))
                ->recycle($categories)
                ->create();
        }

        Post::query()->each(function (Post $post) use ($tags) {
            if (! $post->featured_image_url) {
                $post->featured_image_url = sprintf(
                    'https://picsum.photos/seed/post-%d/1200/630',
                    $post->id
                );
            }

            $post->read_time_minutes = Post::computeReadTimeMinutes($post->content);
            $post->save();

            if ($post->tags()->count() === 0) {
                $post->tags()->sync(
                    $tags->random(fake()->numberBetween(2, 5))->pluck('id')->all()
                );
            }
        });

        $publishedPosts = Post::query()->published()->get();

        $publishedPosts->each(function (Post $post) use ($users) {
            if ($post->comments()->count() === 0) {
                Comment::factory(fake()->numberBetween(2, 8))
                    ->recycle($users)
                    ->create(['post_id' => $post->id]);
            }

            if ($post->likes()->count() === 0) {
                $likers = $users->random(fake()->numberBetween(3, min(12, $users->count())));

                foreach ($likers as $liker) {
                    Like::firstOrCreate([
                        'user_id' => $liker->id,
                        'post_id' => $post->id,
                    ]);
                }
            }
        });

        $this->command?->info(sprintf(
            'Seeded: %d users, %d categories, %d tags, %d posts (%d published / %d drafts), %d comments, %d likes',
            User::count(),
            Category::count(),
            Tag::count(),
            Post::count(),
            Post::where('status', Post::STATUS_PUBLISHED)->count(),
            Post::where('status', Post::STATUS_DRAFT)->count(),
            Comment::count(),
            Like::count(),
        ));
    }
}
