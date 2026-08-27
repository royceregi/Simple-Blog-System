<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Auth', description: 'Authentication endpoints')]

class AuthController extends Controller
{
    #[OA\Post(path: '/api/auth/register', summary: 'Register a new user', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name', 'email', 'password'], properties: [new OA\Property(property: 'name', type: 'string', example: 'Jane Doe'), new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jane@example.com'), new OA\Property(property: 'password', type: 'string', example: 'secret123')])), responses: [new OA\Response(response: 201, description: 'User registered with token'), new OA\Response(response: 422, description: 'Validation error')])]
    public function register(Request $request)
    {
        $data = $request->only(['name', 'email', 'password']);
        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => User::ROLE_USER,
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    #[OA\Post(path: '/api/auth/login', summary: 'Log in', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['email', 'password'], properties: [new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jane@example.com'), new OA\Property(property: 'password', type: 'string', example: 'secret123')])), responses: [new OA\Response(response: 200, description: 'Authenticated user with token'), new OA\Response(response: 401, description: 'Invalid credentials'), new OA\Response(response: 422, description: 'Validation error')])]
    public function login(Request $request)
    {
        $credentials = $request->only(['email', 'password']);

        $validator = Validator::make($credentials, [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if ($user->isRestricted()) {
            return response()->json(['message' => 'This account has been restricted.'], 403);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    #[OA\Post(path: '/api/auth/logout', summary: 'Log out', tags: ['Auth'], security: [['bearerAuth' => []]], responses: [new OA\Response(response: 200, description: 'Logged out')])]
    public function logout(Request $request)
    {
        $user = $request->user();
        if ($user) {
            $user->currentAccessToken()?->delete();
        }

        return response()->json(['message' => 'Logged out']);
    }
}
