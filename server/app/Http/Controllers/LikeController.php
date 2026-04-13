<?php

namespace App\Http\Controllers;

use App\Models\Like;
use Illuminate\Http\Request;

class LikeController extends Controller
{
    public function index()
    {
        return Like::with('user', 'post')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'post_id' => 'required|exists:posts,id|unique:likes,post_id,NULL,id,user_id,' . $request->user_id,
        ]);

        return Like::create($validated);
    }

    public function show(Like $like)
    {
        return $like->load('user', 'post');
    }

    public function update(Request $request, Like $like)
    {
        return $like->load('user', 'post');
    }

    public function destroy(Like $like)
    {
        $like->delete();

        return response()->noContent();
    }
}
