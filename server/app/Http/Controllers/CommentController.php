<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Comments', description: 'Comment management endpoints (all routes require authentication)')]
class CommentController extends Controller
{
    #[OA\Get(path: '/api/comments', summary: 'List comments', tags: ['Comments'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Comment list')])]
    public function index()
    {
        Gate::authorize('viewAny', Comment::class);

        return Comment::with('user', 'post')->get();
    }

    public function mine(Request $request)
    {
        return Comment::query()
            ->where('user_id', $request->user()->id)
            ->with(['post:id,title,slug,status'])
            ->latest()
            ->get();
    }

    #[OA\Post(path: '/api/comments', summary: 'Create a comment', tags: ['Comments'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['content', 'post_id'], properties: [new OA\Property(property: 'content', type: 'string', example: 'Great post!'), new OA\Property(property: 'post_id', type: 'integer', example: 1), new OA\Property(property: 'parent_id', type: 'integer', nullable: true)])), responses: [new OA\Response(response: 201, description: 'Comment created'), new OA\Response(response: 403, description: 'Forbidden'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Comment::class);

        $validated = $request->validate([
            'content' => 'required|string',
            'post_id' => 'required|exists:posts,id',
            'parent_id' => 'sometimes|nullable|integer|exists:comments,id',
        ]);

        $post = Post::query()->findOrFail($validated['post_id']);
        if ($post->status !== 'published') {
            throw ValidationException::withMessages([
                'post_id' => ['Comments are only allowed on published posts.'],
            ]);
        }

        if ($post->comments_enabled === false) {
            throw ValidationException::withMessages([
                'post_id' => ['Comments are disabled for this post.'],
            ]);
        }

        if (! empty($validated['parent_id'])) {
            $parent = Comment::query()->find($validated['parent_id']);
            if (! $parent || (int) $parent->post_id !== (int) $post->id) {
                throw ValidationException::withMessages([
                    'parent_id' => ['Parent comment must belong to the same post.'],
                ]);
            }
        }

        $comment = new Comment($validated);
        $comment->user_id = $request->user()->id;
        $comment->save();

        return $comment->load('user', 'post');
    }

    #[OA\Get(path: '/api/comments/{comment}', summary: 'Get a comment', tags: ['Comments'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'comment', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Comment record')])]
    public function show(Comment $comment)
    {
        Gate::authorize('view', $comment);

        return $comment->load('user', 'post');
    }

    #[OA\Patch(path: '/api/comments/{comment}', summary: 'Update a comment', tags: ['Comments'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'comment', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'content', type: 'string', example: 'Updated comment text')])), responses: [new OA\Response(response: 200, description: 'Comment updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Comment $comment)
    {
        Gate::authorize('update', $comment);

        $validated = $request->validate([
            'content' => 'sometimes|string',
        ]);

        $comment->update($validated);

        return $comment->load('user', 'post');
    }

    #[OA\Delete(path: '/api/comments/{comment}', summary: 'Delete a comment', tags: ['Comments'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'comment', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Comment deleted')])]
    public function destroy(Comment $comment)
    {
        Gate::authorize('delete', $comment);

        $comment->delete();

        return response()->noContent();
    }
}
