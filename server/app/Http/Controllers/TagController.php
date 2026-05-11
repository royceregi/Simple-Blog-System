<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Tags', description: 'Tag management endpoints')]

class TagController extends Controller
{
    #[OA\Get(path: '/api/tags', summary: 'List tags', tags: ['Tags'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Tag list')])]
    public function index()
    {
        Gate::authorize('viewAny', Tag::class);

        return Tag::all();
    }

    #[OA\Post(path: '/api/tags', summary: 'Create a tag', tags: ['Tags'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name'], properties: [new OA\Property(property: 'name', type: 'string', example: 'Laravel', maxLength: 255)])), responses: [new OA\Response(response: 201, description: 'Tag created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Tag::class);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name',
        ]);

        return Tag::create($validated);
    }

    #[OA\Get(path: '/api/tags/{tag}', summary: 'Get a tag', tags: ['Tags'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'tag', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Tag record')])]
    public function show(Tag $tag)
    {
        Gate::authorize('view', $tag);

        return $tag;
    }

    #[OA\Patch(path: '/api/tags/{tag}', summary: 'Update a tag', tags: ['Tags'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'tag', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name'], properties: [new OA\Property(property: 'name', type: 'string', example: 'Laravel', maxLength: 255)])), responses: [new OA\Response(response: 200, description: 'Tag updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Tag $tag)
    {
        Gate::authorize('update', $tag);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name,' . $tag->id,
        ]);

        $tag->update($validated);

        return $tag;
    }

    #[OA\Delete(path: '/api/tags/{tag}', summary: 'Delete a tag', tags: ['Tags'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'tag', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Tag deleted')])]
    public function destroy(Tag $tag)
    {
        Gate::authorize('delete', $tag);

        $tag->delete();

        return response()->noContent();
    }
}
