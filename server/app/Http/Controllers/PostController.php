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

    #[OA\Get(path: '/api/posts', summary: 'List posts', tags: ['Posts'], parameters: [new OA\Parameter(name: 'scope', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['public']))], responses: [new OA\Response(response: 200, description: 'Published posts for public scope or anonymous callers; all posts when authenticated without scope=public')])]
    public function index(Request $request)
    {
        $query = $this->postQuery();

        if ($this->usesPublicScope($request)) {
            return $query->published()->get();
        }

        Gate::authorize('viewAny', Post::class);

        return $query->get();
    }

    #[OA\Post(path: '/api/posts', summary: 'Create a post', tags: ['Posts'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['title', 'content', 'user_id', 'category_id'], properties: [new OA\Property(property: 'title', type: 'string', example: 'My first post'), new OA\Property(property: 'content', type: 'string', example: 'Post body text'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'draft'), new OA\Property(property: 'user_id', type: 'integer', example: 1), new OA\Property(property: 'category_id', type: 'integer', example: 1)])), responses: [new OA\Response(response: 201, description: 'Post created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Post::class);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'status' => 'sometimes|in:draft,published',
            'user_id' => 'required|exists:users,id',
            'category_id' => 'required|exists:categories,id',
        ]);

        return Post::create($validated)->load(self::POST_RELATIONS);
    }

    #[OA\Get(path: '/api/posts/{post}', summary: 'Get a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Post record'), new OA\Response(response: 404, description: 'Draft post hidden from anonymous callers')])]
    public function show(Request $request, Post $post)
    {
        if (! $this->canViewPost($request, $post)) {
            abort(404);
        }

        return $post->load(self::POST_RELATIONS);
    }

    #[OA\Get(path: '/api/posts/{post}/comments', summary: 'List comments for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Comments for a visible post'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function comments(Request $request, Post $post)
    {
        if (! $this->canViewPost($request, $post)) {
            abort(404);
        }

        return $post->comments()->with('user')->get();
    }

    #[OA\Get(path: '/api/posts/{post}/likes', summary: 'List likes for a post', tags: ['Posts'], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Likes for a visible post'), new OA\Response(response: 404, description: 'Post is not publicly visible')])]
    public function likes(Request $request, Post $post)
    {
        if (! $this->canViewPost($request, $post)) {
            abort(404);
        }

        return $post->likes()->with('user')->get();
    }

    #[OA\Put(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2)])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    #[OA\Patch(path: '/api/posts/{post}', summary: 'Update a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [new OA\Property(property: 'title', type: 'string', example: 'Updated title'), new OA\Property(property: 'content', type: 'string', example: 'Updated body'), new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'), new OA\Property(property: 'category_id', type: 'integer', example: 2)])), responses: [new OA\Response(response: 200, description: 'Post updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Post $post)
    {
        Gate::authorize('update', $post);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'status' => 'sometimes|in:draft,published',
            'category_id' => 'sometimes|exists:categories,id',
        ]);

        $post->update($validated);

        return $post->load(self::POST_RELATIONS);
    }

    #[OA\Delete(path: '/api/posts/{post}', summary: 'Delete a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Post deleted')])]
    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->noContent();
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

    private function canViewPost(Request $request, Post $post): bool
    {
        if ($post->status === Post::STATUS_PUBLISHED) {
            return true;
        }

        if (! $request->user()) {
            return false;
        }

        Gate::authorize('view', $post);

        return true;
    }
}
