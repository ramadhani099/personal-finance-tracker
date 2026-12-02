<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    // Setiap tes mulai dari database bersih (di database tes saja)
    use RefreshDatabase;

    public function test_user_can_register_and_gets_default_categories(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $response->assertCreated();
        $this->assertDatabaseHas('users', ['email' => 'budi@example.com']);

        $user = User::where('email', 'budi@example.com')->first();
        $this->assertGreaterThan(0, $user->categories()->count());
    }

    public function test_register_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'budi@example.com']);

        $this->postJson('/api/register', [
            'name' => 'Budi Lain',
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_register_requires_all_fields(): void
    {
        $this->postJson('/api/register', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_login_returns_token_with_correct_credentials(): void
    {
        User::factory()->create([
            'email' => 'budi@example.com',
            'password' => Hash::make('rahasia123'),
        ]);

        $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ])->assertOk()->assertJsonStructure(['message', 'user', 'token']);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'budi@example.com',
            'password' => Hash::make('rahasia123'),
        ]);

        $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'salah-total',
        ])->assertStatus(401)->assertJson(['message' => 'Email atau password salah']);
    }

    public function test_protected_route_requires_token(): void
    {
        $this->getJson('/api/goals')->assertUnauthorized();
    }

    public function test_authenticated_user_can_access_protected_route(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonFragment(['email' => $user->email]);
    }

    public function test_login_is_rate_limited_after_too_many_attempts(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'email' => 'nobody@example.com',
                'password' => 'salah-total',
            ]);
        }

        $this->postJson('/api/login', [
            'email' => 'nobody@example.com',
            'password' => 'salah-total',
        ])->assertStatus(429);
    }
}