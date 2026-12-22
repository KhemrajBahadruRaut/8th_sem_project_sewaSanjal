<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        if (User::query()->where('is_admin', true)->exists()) {
            return response()->json([
                'message' => 'Administrator setup is already complete. Sign in with the existing administrator account.',
            ], 409);
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => Str::lower($data['email']),
            'password' => $data['password'],
            'is_admin' => true,
        ]);

        return $this->authenticatedResponse($user, 'Administrator account created.');
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', Str::lower($data['email']))->first();

        if (! $user || ! $user->is_admin || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'The email or password is incorrect.'], 401);
        }

        return $this->authenticatedResponse($user, 'Signed in successfully.');
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user?->is_admin) {
            return response()->json(['message' => 'Administrator access is required.'], 403);
        }

        return response()->json(['user' => $user->only(['id', 'name', 'email'])]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Signed out successfully.']);
    }

    private function authenticatedResponse(User $user, string $message): JsonResponse
    {
        $token = $user->createToken('sewasanjal-admin')->plainTextToken;

        return response()->json([
            'message' => $message,
            'token' => $token,
            'user' => $user->only(['id', 'name', 'email']),
        ]);
    }
}
