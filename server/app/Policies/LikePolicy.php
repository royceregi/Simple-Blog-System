<?php

namespace App\Policies;

use App\Models\Like;
use App\Models\User;

class LikePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, Like $like): bool
    {
        return $user->isAdmin() || $user->id === $like->user_id;
    }

    public function create(User $user): bool
    {
        return filled($user->id);
    }

    public function update(User $user, Like $like): bool
    {
        return $user->id === $like->user_id || $user->isAdmin();
    }

    public function delete(User $user, Like $like): bool
    {
        return $user->id === $like->user_id || $user->isAdmin();
    }
}
