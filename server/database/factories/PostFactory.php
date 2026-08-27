<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    protected $model = Post::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $content = fake()->paragraphs(fake()->numberBetween(3, 8), true);

        return [
            'title' => fake()->sentence(6),
            'content' => $content,
            'status' => fake()->randomElement([Post::STATUS_DRAFT, Post::STATUS_PUBLISHED]),
            'user_id' => User::factory(),
            'category_id' => Category::factory(),
            'featured_image_url' => fake()->boolean(85) ? $this->coverImageUrl() : null,
            'read_time_minutes' => Post::computeReadTimeMinutes($content),
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => Post::STATUS_PUBLISHED,
            'featured_image_url' => $attributes['featured_image_url'] ?? $this->coverImageUrl(),
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => Post::STATUS_DRAFT,
        ]);
    }

    private function coverImageUrl(): string
    {
        return sprintf('https://picsum.photos/seed/%s/1200/630', fake()->uuid());
    }
}
