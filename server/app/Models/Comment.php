<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @method static Comment create(array $attributes = [])
 * @method static Comment|null find($id)
 * @method static \Illuminate\Database\Eloquent\Collection all()
 * @method Comment load(...$relations)
 * @method void update(array $attributes = [])
 * @method void delete()
 * @method \Illuminate\Database\Eloquent\Relations\BelongsTo belongsTo(string $related, ?string $foreignKey = null)
 * @method static \Illuminate\Database\Eloquent\Builder with(...$relations)
 *
 * @property int $id
 */
class Comment extends Model
{
    use HasFactory;

    protected $fillable = [
        'content',
        'post_id',
        'parent_id',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Comment::class, 'parent_id');
    }

    public function replies(): HasMany
    {
        return $this->hasMany(Comment::class, 'parent_id');
    }
}
