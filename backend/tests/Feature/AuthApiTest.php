<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_login_returns_a_token(): void
    {
        $user = User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'owner@example.com',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'token',
                    'token_type',
                    'expires_at',
                    'user' => ['id', 'name', 'email'],
                ],
            ])
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonMissingPath('data.user.password');

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_invalid_password_is_rejected(): void
    {
        User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password',
        ]);

        $this->postJson('/api/login', [
            'email' => 'owner@example.com',
            'password' => 'wrong-password',
        ])
            ->assertUnauthorized()
            ->assertJsonPath(
                'message',
                'The provided credentials are incorrect.'
            );

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_protected_endpoints_reject_guests(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
        $this->getJson('/api/products')->assertUnauthorized();
        $this->getJson('/api/sales')->assertUnauthorized();
        $this->getJson('/api/dashboard/summary')
            ->assertUnauthorized();
    }

    public function test_token_can_access_private_routes_and_logout(): void
{
    User::factory()->create([
        'email' => 'owner@example.com',
        'password' => 'password',
    ]);

    // Step 1: Log in and receive a token.
    $login = $this->postJson('/api/login', [
        'email' => 'owner@example.com',
        'password' => 'password',
    ])->assertOk();

    $token = $login->json('data.token');

    // Step 2: Confirm the token can access a protected route.
    $this->withToken($token)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('email', 'owner@example.com');

    // Step 3: Log out and revoke the token.
    $this->withToken($token)
        ->postJson('/api/logout')
        ->assertOk()
        ->assertJsonPath(
            'message',
            'Logged out successfully.'
        );

    // Step 4: Prove the token was removed from the database.
    $this->assertDatabaseCount('personal_access_tokens', 0);

    // Step 5: Reset cached guards before the next simulated request.
    $this->app['auth']->forgetGuards();

    // Step 6: The revoked token must no longer work.
    $this->withToken($token)
        ->getJson('/api/user')
        ->assertUnauthorized();
}
}
