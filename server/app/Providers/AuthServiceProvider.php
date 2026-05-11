<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\Tag;
use App\Policies\AuthenticatedAdminPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
  public function boot(): void
  {
    Gate::policy(Category::class, AuthenticatedAdminPolicy::class);
    Gate::policy(Tag::class, AuthenticatedAdminPolicy::class);
    Gate::policy(Post::class, AuthenticatedAdminPolicy::class);
    Gate::policy(Comment::class, AuthenticatedAdminPolicy::class);
    Gate::policy(Like::class, AuthenticatedAdminPolicy::class);
  }
}
