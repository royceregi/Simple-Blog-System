<?php

namespace App\Http\Controllers;

use App\Models\Follow;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    public function index(Request $request)
    {
        return Follow::query()
            ->where('follower_id', $request->user()->id)
            ->with('following:id,name,username,avatar_url')
            ->get();
    }

    public function store(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            abort(422, 'You cannot follow yourself.');
        }

        $follow = Follow::firstOrCreate([
            'follower_id' => $request->user()->id,
            'following_id' => $user->id,
        ]);

        return response()->json($follow, 201);
    }

    public function destroy(Request $request, User $user)
    {
        Follow::query()
            ->where('follower_id', $request->user()->id)
            ->where('following_id', $user->id)
            ->delete();

        return response()->noContent();
    }
}
