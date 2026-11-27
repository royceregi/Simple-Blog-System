<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Admin', description: 'Administrator moderation endpoints (require admin role)')]
class AdminModerationController extends Controller
{
    #[OA\Get(
        path: '/api/admin/posts',
        summary: 'List all posts for moderation',
        tags: ['Admin'],
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'All posts across authors and statuses'),
            new OA\Response(response: 403, description: 'Forbidden'),
        ]
    )]
    public function posts(Request $request)
    {
        $userId = $request->user()->id;

        return Post::query()
            ->with(['user', 'category', 'tags', 'comments', 'likes'])
            ->where(function ($query) use ($userId): void {
                $query->where('status', Post::STATUS_PUBLISHED)
                    ->orWhere('user_id', $userId);
            })
            ->latest()
            ->get();
    }

    #[OA\Get(
        path: '/api/admin/comments',
        summary: 'List all comments for moderation',
        tags: ['Admin'],
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'All comments'),
            new OA\Response(response: 403, description: 'Forbidden'),
        ]
    )]
    public function comments()
    {
        return Comment::query()
            ->with(['user', 'post'])
            ->latest()
            ->get();
    }

    #[OA\Delete(
        path: '/api/admin/comments/{comment}',
        summary: 'Delete a comment (spam/abuse)',
        tags: ['Admin'],
        security: [['bearerAuth' => []]],
        parameters: [
            new OA\Parameter(name: 'comment', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 204, description: 'Comment deleted'),
            new OA\Response(response: 403, description: 'Forbidden'),
        ]
    )]
    public function destroyComment(Comment $comment)
    {
        $comment->delete();

        return response()->noContent();
    }

    #[OA\Get(
        path: '/api/admin/users',
        summary: 'List users for moderation',
        tags: ['Admin'],
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'User list'),
            new OA\Response(response: 403, description: 'Forbidden'),
        ]
    )]
    public function users()
    {
        return User::query()
            ->orderBy('id')
            ->get(['id', 'name', 'email', 'role', 'is_restricted', 'created_at', 'updated_at']);
    }

    #[OA\Patch(
        path: '/api/admin/users/{user}/restrict',
        summary: 'Restrict or restore a user account',
        tags: ['Admin'],
        security: [['bearerAuth' => []]],
        parameters: [
            new OA\Parameter(name: 'user', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['is_restricted'],
                properties: [
                    new OA\Property(property: 'is_restricted', type: 'boolean', example: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Updated user'),
            new OA\Response(response: 403, description: 'Forbidden'),
            new OA\Response(response: 422, description: 'Validation error'),
        ]
    )]
    public function restrict(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            abort(422, 'You cannot restrict your own account.');
        }

        if ($user->isAdmin()) {
            abort(422, 'Administrator accounts cannot be restricted.');
        }

        $validated = $request->validate([
            'is_restricted' => 'required|boolean',
        ]);

        $user->is_restricted = $validated['is_restricted'];
        $user->save();

        if ($user->is_restricted) {
            $user->tokens()->delete();
        }

        return $user->only([
            'id',
            'name',
            'email',
            'role',
            'is_restricted',
            'created_at',
            'updated_at',
        ]);
    }
}
