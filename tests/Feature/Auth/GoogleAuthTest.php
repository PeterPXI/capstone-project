<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_access_dashboard_without_email_verification(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk();
    }

    public function test_google_redirect_fails_gracefully_when_not_configured(): void
    {
        config([
            'services.google.client_id' => null,
            'services.google.client_secret' => null,
        ]);

        $this->get(route('auth.google.redirect'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('email');
    }

    public function test_google_redirect_sends_user_to_google_with_state(): void
    {
        config([
            'services.google.client_id' => 'test-client-id',
            'services.google.client_secret' => 'test-client-secret',
            'services.google.redirect' => 'http://127.0.0.1:8000/auth/google/callback',
        ]);

        $response = $this->get(route('auth.google.redirect', ['account_type' => 'seller']));

        $response->assertRedirect();
        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $location);
        $this->assertStringContainsString('client_id=test-client-id', $location);
        $this->assertStringContainsString('state='.session('google_oauth_state'), $location);
        $this->assertSame('seller', session('google_oauth_account_type'));
    }

    public function test_google_callback_creates_and_signs_in_new_user(): void
    {
        config([
            'services.google.client_id' => 'test-client-id',
            'services.google.client_secret' => 'test-client-secret',
            'services.google.redirect' => 'http://127.0.0.1:8000/auth/google/callback',
        ]);

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'fake-access-token']),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-123456',
                'email' => 'new.user@gmail.com',
                'name' => 'Google User',
                'picture' => 'https://example.com/avatar.jpg',
                'email_verified' => true,
            ]),
        ]);

        $response = $this->withSession([
            'google_oauth_state' => 'valid-state',
            'google_oauth_account_type' => 'both',
        ])->get(route('auth.google.callback', [
            'state' => 'valid-state',
            'code' => 'auth-code-123',
        ]));

        $response->assertRedirect(route('dashboard', absolute: false));
        $this->assertAuthenticated();

        $user = User::where('email', 'new.user@gmail.com')->firstOrFail();
        $this->assertSame('google-123456', $user->google_id);
        $this->assertSame('https://example.com/avatar.jpg', $user->avatar_url);
        $this->assertTrue($user->is_buyer);
        $this->assertTrue($user->is_seller);
        $this->assertNotNull($user->email_verified_at);
        $this->assertDatabaseHas('buyer_profiles', ['user_id' => $user->id]);
        $this->assertDatabaseHas('seller_profiles', ['user_id' => $user->id]);
    }
}
