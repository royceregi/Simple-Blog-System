<?php

namespace App\Http\Controllers;

use App\Models\Like;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Likes', description: 'Like management endpoints (all routes require authentication)')]
class LikeController extends Controller
{
    #[OA\Get(path: '/api/likes', summary: 'List likes', tags: ['Likes'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Like list')])]
    public function index()
    {
        Gate::authorize('viewAny', Like::class);

        return Like::with('user', 'post')->get();
    }

    #[OA\Post(path: '/api/likes', summary: 'Create a like', tags: ['Likes'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['user_id', 'post_id'], properties: [new OA\Property(property: 'user_id', type: 'integer', example: 1), new OA\Property(property: 'post_id', type: 'integer', example: 1)])), responses: [new OA\Response(response: 201, description: 'Like created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Like::class);

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'post_id' => 'required|exists:posts,id|unique:likes,post_id,NULL,id,user_id,'.$request->user_id,
        ]);

        return Like::create($validated)->load('user', 'post');
    }

    #[OA\Get(path: '/api/likes/{like}', summary: 'Get a like', tags: ['Likes'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'like', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Like record')])]
    public function show(Like $like)
    {
        Gate::authorize('view', $like);

        return $like->load('user', 'post');
    }

    #[OA\Patch(path: '/api/likes/{like}', summary: 'Update a like', tags: ['Likes'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'like', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['user_id', 'post_id'], properties: [new OA\Property(property: 'user_id', type: 'integer', example: 1), new OA\Property(property: 'post_id', type: 'integer', example: 2)])), responses: [new OA\Response(response: 200, description: 'Like updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Like $like)
    {
        Gate::authorize('update', $like);

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'post_id' => 'required|exists:posts,id|unique:likes,post_id,'.$like->id.',id,user_id,'.$request->user_id,
        ]);

        $like->update($validated);

        return $like->load('user', 'post');
    }

    #[OA\Delete(path: '/api/likes/{like}', summary: 'Delete a like', tags: ['Likes'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'like', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Like deleted')])]
    public function destroy(Like $like)
    {
        Gate::authorize('delete', $like);

        $like->delete();

        return response()->noContent();
    }
}
