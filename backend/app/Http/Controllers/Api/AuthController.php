<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    // ACTION 1: Login and create an API token.
    public function login(Request $request): JsonResponse
    {
        // Check that the client sent the required fields.
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        // Find the account by its email.
        $user = User::where(
            'email',
            $credentials['email']
        )->first();

        // Never reveal whether the email or password was incorrect.
        if (
            ! $user ||
            ! Hash::check(
                $credentials['password'],
                $user->password
            )
        ) {
            return response()->json([
                'message' => 'The provided credentials are incorrect.',
            ], 401);
        }

        // Make this token expire after 12 hours.
        $expiresAt = now()->addHours(12);

        // Save the token in the database.
        $token = $user->createToken(
            'smartsales-api',
            ['*'],
            $expiresAt
        );

        // Return the plain token ONCE to the client.
        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'token_type' => 'Bearer',
                'expires_at' => $expiresAt->toIso8601String(),
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ],
            ],
        ]);
    }

    // ACTION 2: Logout and revoke the current token.
    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }
}
