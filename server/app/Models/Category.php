<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @method static Category create(array $attributes = [])
 * @method static Category|null find($id)
 * @method static \Illuminate\Database\Eloquent\Collection all()
 * @method void update(array $attributes = [])
 * @method void delete()
 * @method \Illuminate\Database\Eloquent\Relations\HasMany hasMany(string $related, ?string $foreignKey = null)
 *
 * @property int $id
 */
class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
    ];

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }
}
