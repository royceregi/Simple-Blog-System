<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Posts', description: 'Post management endpoints')]

class PostController extends Controller
{
    #[OA\Get(path: '/api/posts', summary: 'List posts', tags: ['Posts'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Post list')])]
    public function index()
    {
        Gate::authorize('viewAny', Post::class);

        return Post::with('user', 'category', 'tags', 'comments', 'likes')->get();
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

        return Post::create($validated)->load('user', 'category', 'tags', 'comments', 'likes');
    }

    #[OA\Get(path: '/api/posts/{post}', summary: 'Get a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Post record')])]
    public function show(Post $post)
    {
        Gate::authorize('view', $post);

        return $post->load('user', 'category', 'tags', 'comments', 'likes');
    }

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

        return $post->load('user', 'category', 'tags', 'comments', 'likes');
    }

    #[OA\Delete(path: '/api/posts/{post}', summary: 'Delete a post', tags: ['Posts'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'post', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Post deleted')])]
    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->noContent();
    }
}
