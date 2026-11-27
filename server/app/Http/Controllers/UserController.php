<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Users', description: 'User profile endpoints')]

class UserController extends Controller
{
    #[OA\Get(
        path: '/api/users/{user}',
        summary: 'Get a user profile',
        tags: ['Users'],
        parameters: [
            new OA\Parameter(
                name: 'user',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer')
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'User profile with published posts'),
            new OA\Response(response: 404, description: 'User not found'),
        ]
    )]
    public function show(Request $request, User $user)
    {
        return $this->profilePayload($request, $user);
    }

    #[OA\Patch(
        path: '/api/users/{user}',
        summary: 'Update your profile details',
        tags: ['Users'],
        security: [['bearerAuth' => []]],
        parameters: [
            new OA\Parameter(
                name: 'user',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer')
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'email'],
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Jane Doe', maxLength: 255),
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jane@example.com'),
                    new OA\Property(property: 'password', type: 'string', example: 'secret123', minLength: 6),
                    new OA\Property(property: 'password_confirmation', type: 'string', example: 'secret123'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Updated user profile'),
            new OA\Response(response: 403, description: 'Cannot update another user'),
            new OA\Response(response: 422, description: 'Validation error'),
        ]
    )]
    public function update(Request $request, User $user)
    {
        if ($request->user()->id !== $user->id) {
            abort(403, 'You can only update your own profile.');
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255|unique:users,email,'.$user->id,
            'password' => 'nullable|string|min:6|confirmed',
            'readme' => 'sometimes|nullable|string|max:20000',
        ]);

        if (array_key_exists('name', $validated)) {
            $user->name = $validated['name'];
        }

        if (array_key_exists('email', $validated)) {
            $user->email = $validated['email'];
        }

        if (array_key_exists('readme', $validated)) {
            $user->readme = $validated['readme'];
        }

        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }

        $user->save();

        return $this->profilePayload($request, $user->fresh());
    }

    /**
     * @return array<string, mixed>
     */
    private function profilePayload(Request $request, User $user): array
    {
        $posts = $user->posts()
            ->published()
            ->with(['category', 'tags'])
            ->latest()
            ->get();

        $payload = [
            'id' => $user->id,
            'name' => $user->name,
            'readme' => $user->readme,
            'created_at' => $user->created_at,
            'updated_at' => $user->updated_at,
            'posts_count' => $posts->count(),
            'posts' => $posts,
        ];

        if ($request->user()?->id === $user->id) {
            $payload['email'] = $user->email;
            $payload['role'] = $user->role;
        }

        return $payload;
    }
}
