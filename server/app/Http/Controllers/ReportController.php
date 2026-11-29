<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\Report;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function index()
    {
        return Report::query()
            ->with(['user:id,name,email', 'post:id,title,status,user_id'])
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'post_id' => 'required|exists:posts,id',
            'reason' => 'required|string|min:5|max:500',
        ]);

        $post = Post::query()->findOrFail($validated['post_id']);
        if ($post->status !== Post::STATUS_PUBLISHED) {
            abort(422, 'Only published posts can be reported.');
        }

        $report = Report::create([
            'user_id' => $request->user()->id,
            'post_id' => $post->id,
            'reason' => $validated['reason'],
            'status' => 'open',
        ]);

        return response()->json($report->load(['user:id,name', 'post:id,title']), 201);
    }

    public function update(Request $request, Report $report)
    {
        $validated = $request->validate([
            'status' => 'required|in:open,resolved,dismissed',
        ]);

        $report->update($validated);

        return $report->load(['user:id,name,email', 'post:id,title,status,user_id']);
    }
}
