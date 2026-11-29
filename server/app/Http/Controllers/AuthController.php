<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Auth', description: 'Authentication endpoints')]

class AuthController extends Controller
{
    #[OA\Post(path: '/api/auth/register', summary: 'Register a new user', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['name', 'email', 'password'], properties: [new OA\Property(property: 'name', type: 'string', example: 'Jane Doe'), new OA\Property(property: 'username', type: 'string', example: 'janedoe'), new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jane@example.com'), new OA\Property(property: 'password', type: 'string', example: 'secret123'), new OA\Property(property: 'password_confirmation', type: 'string', example: 'secret123'), new OA\Property(property: 'avatar_url', type: 'string', nullable: true)])), responses: [new OA\Response(response: 201, description: 'User registered with token'), new OA\Response(response: 422, description: 'Validation error')])]
    public function register(Request $request)
    {
        $data = $request->only(['name', 'username', 'email', 'password', 'password_confirmation', 'avatar_url']);
        $rules = [
            'name' => 'required|string|max:255',
            'username' => 'sometimes|nullable|string|alpha_dash|min:3|max:50|unique:users,username',
            'email' => 'required|email|unique:users,email',
            'password' => $request->has('password_confirmation')
                ? 'required|string|min:6|confirmed'
                : 'required|string|min:6',
            'avatar_url' => 'sometimes|nullable|url|max:2048',
        ];

        $validator = Validator::make($data, $rules);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $username = ! empty($data['username'])
            ? strtolower((string) $data['username'])
            : $this->generateUniqueUsername((string) $data['name']);

        $user = User::create([
            'name' => $data['name'],
            'username' => $username,
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'avatar_url' => $data['avatar_url'] ?? null,
            'role' => User::ROLE_USER,
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    #[OA\Post(path: '/api/auth/login', summary: 'Log in', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['password'], properties: [new OA\Property(property: 'email', type: 'string', example: 'jane@example.com'), new OA\Property(property: 'login', type: 'string', example: 'janedoe or jane@example.com'), new OA\Property(property: 'password', type: 'string', example: 'secret123')])), responses: [new OA\Response(response: 200, description: 'Authenticated user with token'), new OA\Response(response: 401, description: 'Invalid credentials'), new OA\Response(response: 422, description: 'Validation error')])]
    public function login(Request $request)
    {
        $credentials = $request->only(['email', 'login', 'password']);

        $validator = Validator::make($credentials, [
            'email' => 'required_without:login|nullable|string',
            'login' => 'required_without:email|nullable|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $identifier = trim((string) ($credentials['login'] ?? $credentials['email'] ?? ''));

        $user = User::query()
            ->where('email', $identifier)
            ->orWhere('username', strtolower($identifier))
            ->first();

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

    #[OA\Post(path: '/api/auth/forgot-password', summary: 'Request a password reset token', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['email'], properties: [new OA\Property(property: 'email', type: 'string', format: 'email')])), responses: [new OA\Response(response: 200, description: 'Reset instructions generated')])]
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user) {
            return response()->json([
                'message' => 'If an account exists for that email, reset instructions have been prepared.',
            ]);
        }

        $token = Password::broker()->createToken($user);

        return response()->json([
            'message' => 'Password reset token generated.',
            'reset_token' => app()->environment(['local', 'testing']) ? $token : null,
        ]);
    }

    #[OA\Post(path: '/api/auth/reset-password', summary: 'Reset password using token', tags: ['Auth'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['email', 'token', 'password', 'password_confirmation'], properties: [new OA\Property(property: 'email', type: 'string', format: 'email'), new OA\Property(property: 'token', type: 'string'), new OA\Property(property: 'password', type: 'string'), new OA\Property(property: 'password_confirmation', type: 'string')])), responses: [new OA\Response(response: 200, description: 'Password reset'), new OA\Response(response: 422, description: 'Invalid or expired token')])]
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $status = Password::broker()->reset(
            $validated,
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                ])->save();
                $user->tokens()->delete();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => __($status),
            ], 422);
        }

        return response()->json(['message' => 'Password has been reset successfully.']);
    }

    private function generateUniqueUsername(string $name): string
    {
        $base = Str::slug($name, '_') ?: 'user';
        $base = substr($base, 0, 40);
        $candidate = $base;
        $counter = 1;

        while (User::where('username', $candidate)->exists()) {
            $candidate = "{$base}_{$counter}";
            $counter++;
        }

        return $candidate;
    }
}
