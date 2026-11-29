<?php

namespace App\Http\Controllers;

use App\Models\Bookmark;
use App\Models\Post;
use Illuminate\Http\Request;

class BookmarkController extends Controller
{
    public function index(Request $request)
    {
        $postIds = Bookmark::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->pluck('post_id');

        return Post::query()
            ->whereIn('id', $postIds)
            ->where('status', Post::STATUS_PUBLISHED)
            ->with(['user', 'category', 'tags', 'comments', 'likes'])
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'post_id' => 'required|exists:posts,id',
        ]);

        $post = Post::query()->findOrFail($validated['post_id']);
        if ($post->status !== Post::STATUS_PUBLISHED) {
            abort(422, 'Only published posts can be bookmarked.');
        }

        $bookmark = Bookmark::firstOrCreate([
            'user_id' => $request->user()->id,
            'post_id' => $post->id,
        ]);

        return response()->json($bookmark, 201);
    }

    public function destroy(Request $request, Post $post)
    {
        Bookmark::query()
            ->where('user_id', $request->user()->id)
            ->where('post_id', $post->id)
            ->delete();

        return response()->noContent();
    }
}
