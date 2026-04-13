<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index()
    {
        return Post::with('user', 'category', 'tags', 'comments', 'likes')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'status' => 'sometimes|in:draft,published',
            'user_id' => 'required|exists:users,id',
            'category_id' => 'required|exists:categories,id',
        ]);

        return Post::create($validated);
    }

    public function show(Post $post)
    {
        return $post->load('user', 'category', 'tags', 'comments', 'likes');
    }

    public function update(Request $request, Post $post)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'status' => 'sometimes|in:draft,published',
            'category_id' => 'sometimes|exists:categories,id',
        ]);

        $post->update($validated);

        return $post->load('user', 'category', 'tags', 'comments', 'likes');
    }

    public function destroy(Post $post)
    {
        $post->delete();

        return response()->noContent();
    }
}
