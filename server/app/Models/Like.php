<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @method static Like create(array $attributes = [])
 * @method static Like|null find($id)
 * @method static \Illuminate\Database\Eloquent\Collection all()
 * @method Like load(...$relations)
 * @method void update(array $attributes = [])
 * @method void delete()
 * @method \Illuminate\Database\Eloquent\Relations\BelongsTo belongsTo(string $related, ?string $foreignKey = null)
 * @method static \Illuminate\Database\Eloquent\Builder with(...$relations)
 * @property int $id
 */
class Like extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'post_id',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }
}
