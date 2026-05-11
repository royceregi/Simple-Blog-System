<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Categories', description: 'Category management endpoints')]

class CategoryController extends Controller
{
    #[OA\Get(path: '/api/categories', summary: 'List categories', tags: ['Categories'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Category list')])]
    public function index()
    {
        Gate::authorize('viewAny', Category::class);

        return Category::all();
    }

    #[OA\Post(path: '/api/categories', summary: 'Create a category', tags: ['Categories'], security: [['bearerAuth' => []]], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name'], properties: [new OA\Property(property: 'name', type: 'string', example: 'News', maxLength: 255)])), responses: [new OA\Response(response: 201, description: 'Category created'), new OA\Response(response: 422, description: 'Validation error')])]
    public function store(Request $request)
    {
        Gate::authorize('create', Category::class);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
        ]);

        return Category::create($validated);
    }

    #[OA\Get(path: '/api/categories/{category}', summary: 'Get a category', tags: ['Categories'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'category', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Category record')])]
    public function show(Category $category)
    {
        Gate::authorize('view', $category);

        return $category;
    }

    #[OA\Patch(path: '/api/categories/{category}', summary: 'Update a category', tags: ['Categories'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'category', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name'], properties: [new OA\Property(property: 'name', type: 'string', example: 'News', maxLength: 255)])), responses: [new OA\Response(response: 200, description: 'Category updated'), new OA\Response(response: 422, description: 'Validation error')])]
    public function update(Request $request, Category $category)
    {
        Gate::authorize('update', $category);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $category->id,
        ]);

        $category->update($validated);

        return $category;
    }

    #[OA\Delete(path: '/api/categories/{category}', summary: 'Delete a category', tags: ['Categories'], security: [['bearerAuth' => []]], parameters: [new OA\Parameter(name: 'category', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Category deleted')])]
    public function destroy(Category $category)
    {
        Gate::authorize('delete', $category);

        $category->delete();

        return response()->noContent();
    }
}
