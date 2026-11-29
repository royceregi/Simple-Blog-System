<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * @method static Post create(array $attributes = [])
 * @method static Post|null find($id)
 * @method static \Illuminate\Database\Eloquent\Collection all()
 * @method Post load(...$relations)
 * @method void update(array $attributes = [])
 * @method void delete()
 * @method \Illuminate\Database\Eloquent\Relations\BelongsTo belongsTo(string $related, ?string $foreignKey = null)
 * @method \Illuminate\Database\Eloquent\Relations\HasMany hasMany(string $related, ?string $foreignKey = null)
 * @method \Illuminate\Database\Eloquent\Relations\BelongsToMany belongsToMany(string $related, ?string $table = null)
 * @method static \Illuminate\Database\Eloquent\Builder with(...$relations)
 *
 * @property int $id
 */
class Post extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const STATUS_ARCHIVED = 'archived';

    /**
     * Average adult reading speed used for estimated read time.
     */
    public const WORDS_PER_MINUTE = 200;

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'content',
        'status',
        'scheduled_at',
        'category_id',
        'featured_image_url',
        'read_time_minutes',
        'comments_enabled',
        'views_count',
    ];

    protected static function booted(): void
    {
        static::saving(function (Post $post): void {
            if (blank($post->slug) || ($post->isDirty('title') && ! $post->isDirty('slug'))) {
                $post->slug = self::generateUniqueSlug($post->title, $post->id);
            }

            $shouldCompute = $post->read_time_minutes === null
                || ($post->isDirty('content') && ! $post->isDirty('read_time_minutes'));

            if ($shouldCompute) {
                $post->read_time_minutes = self::computeReadTimeMinutes($post->content);
            }

            $post->read_time_minutes = max(1, (int) $post->read_time_minutes);
        });
    }

    public static function generateUniqueSlug(?string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug((string) $title) ?: 'post';
        $candidate = $base;
        $counter = 1;

        while (
            self::query()
                ->where('slug', $candidate)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $candidate = "{$base}-{$counter}";
            $counter++;
        }

        return $candidate;
    }

    public static function computeReadTimeMinutes(?string $content): int
    {
        $words = preg_split('/\s+/', trim(strip_tags((string) $content)), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return max(1, (int) ceil(count($words) / self::WORDS_PER_MINUTE));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'read_time_minutes' => 'integer',
            'scheduled_at' => 'datetime',
            'comments_enabled' => 'boolean',
            'views_count' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'post_tag');
    }

    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }

    public function editHistories(): HasMany
    {
        return $this->hasMany(PostEditHistory::class)->latest();
    }

    public function scopePublished($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    public function scopeOwnedBy($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }
}
