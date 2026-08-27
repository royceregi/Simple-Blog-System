<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Posts', description: 'Post management endpoints')]

class PostController extends Controller
{
    private const POST_RELATIONS = ['user', 'category', 'tags', 'comments', 'likes'];

    #[OA\Get(
        path: '/api/posts',
        summary: 'List posts',
        tags: ['Posts'],
        parameters: [
            new OA\Parameter(name: 'scope', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['public'])),
            new OA\Parameter(name: 'mine', in: 'query', required: false, schema: new OA\Schema(type: 'boolean'), description: 'When true, return only the authenticated user\'s posts (all statuses)'),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Published posts for public scope or anonymous callers; own posts for creators; all posts for admins without mine=1'),
        ]
    )]
    public function index(Request $request)
    {
        $query = $this->postQuery();

        if ($this->usesPublicScope($request)) {
            return $query->published()->latest()->get();
        }

        Gate::authorize('viewAny', Post::class);

        if ($request->boolean('mine') || ! $request->user()->isAdmin()) {
            $query->ownedBy($request->user()->id);
        }

        return $query->latest()->get();
    }

    #[OA\Get(
        path: '/api/me/posts',
        summary: 'List the authenticated creator\'s posts',
        tags: ['Posts'],
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Draft and published posts owned by the current user'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
        ]
    )]
    public function mine(Request $request)
    {
        Gate::authorize('viewAny', Post::class);

        return $this->postQuery()
            ->ownedBy($request->user()->id)
            ->latest()
            ->get();
    }

    #[OA\Post(path: '/api/posts', summary: 'Create a post', tags: ['Posts'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['title', 'content', 'category_id'], properties: [new OA\Property(property: 'title', type: 'string', example: 'My first post'), new OA\Property(property: 'content', type: 'string', example: 'Post body text'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'draft'), new OA\Property(property: 'category_id', type: 'integer', example: 1), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true, example: 'https://picsum.photos/seed/post1/1200/630'), new OA\Property(property: 'read_time_minutes', type: 'integer', example: 4), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 201, description: 'Post created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Post::class);

        [$validated, $tagIds] = $this->validatedPostPayload($request, isUpdate: false);

        $post = new Post($validated);
        $post->user_id = $request->user()->id;
        $post->save();
        $post->tags()->sync($tagIds ?? []);

        return $post->load(self::POST_RELATIONS);
    }

    #[OA\Get(path: '/api/posts/{post}', summary: 'Get a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Post record'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Draft post hidden from anonymous callers')])]
    public function show(Request $request, Post $post)
    {
        $this->ensurePostIsVisible($request, $post);

        return $post->load(self::POST_RELATIONS);
    }

    #[OA\Get(path: '/api/posts/{post}/comments', summary: 'List comments for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Comments for a visible post'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function comments(Request $request, Post $post)
    {
        $this->ensurePostIsVisible($request, $post);

        return $post->comments()->with('user')->get();
    }

    #[OA\Get(path: '/api/posts/{post}/likes', summary: 'List likes for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Likes for a visible post'), new OA\Response(response: 403, description: 'Authenticated non-owner blocked from draft'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function likes(Request $request, Post $post)
    {
        $this->ensurePostIsVisible($request, $post);

        return $post->likes()->with('user')->get();
    }

    #[OA\Put(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true), new OA\Property(property: 'read_time_minutes', type: 'integer'), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    #[OA\Patch(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2), new OA\Property(property: 'featured_image_url', type: 'string', nullable: true), new OA\Property(property: 'read_time_minutes', type: 'integer'), new OA\Property(property: 'tag_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [1, 2])])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Post $post)
    {
        Gate::authorize('update', $post);

        [$validated, $tagIds] = $this->validatedPostPayload($request, isUpdate: true);

        $post->update($validated);

        if ($tagIds !== null) {
            $post->tags()->sync($tagIds);
        }

        return $post->load(self::POST_RELATIONS);
    }

    #[OA\Delete(path: '/api/posts/{post}', summary: 'Delete a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Post deleted')])]
    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->noContent();
    }

    /**
     * @return array{0: array<string, mixed>, 1: list<int>|null}
     */
    private function validatedPostPayload(Request $request, bool $isUpdate): array
    {
        $validated = $request->validate([
            'title' => $isUpdate ? 'sometimes|string|max:255' : 'required|string|max:255',
            'content' => $isUpdate ? 'sometimes|string' : 'required|string',
            'status' => 'sometimes|in:draft,published',
            'category_id' => $isUpdate ? 'sometimes|exists:categories,id' : 'required|exists:categories,id',
            'featured_image_url' => 'sometimes|nullable|string|max:2048',
            'read_time_minutes' => 'sometimes|integer|min:1',
            'tag_ids' => 'sometimes|array',
            'tag_ids.*' => 'integer|distinct|exists:tags,id',
        ]);

        $tagIds = array_key_exists('tag_ids', $validated)
            ? array_values($validated['tag_ids'])
            : null;
        unset($validated['tag_ids']);

        return [$validated, $tagIds];
    }

    private function postQuery(): Builder
    {
        return Post::with(self::POST_RELATIONS);
    }

    private function usesPublicScope(Request $request): bool
    {
        if (! $request->user()) {
            return true;
        }

        return $request->query('scope') === 'public';
    }

    private function ensurePostIsVisible(Request $request, Post $post): void
    {
        if ($post->status === Post::STATUS_PUBLISHED) {
            return;
        }

        $user = $request->user();

        if (! $user) {
            abort(404);
        }

        if (! $user->can('view', $post)) {
            abort(403);
        }
    }
}
