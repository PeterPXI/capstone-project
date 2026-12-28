<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class RegistrationMailFailureTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_preserves_the_account_and_profiles_when_verification_email_cannot_be_sent(): void
    {
        Notification::shouldReceive('send')->once()
            ->andThrow(new TransportException('The email provider is unavailable.'));
        $this->get('/register')->assertOk();
        $sessionId = session()->getId();

        $this->post('/register', $this->registrationData())
            ->assertRedirect(route('verification.notice'))
            ->assertSessionHas('status', 'verification-link-failed')
            ->assertSessionHasErrors(['email' => __('verification.registration_failed')]);

        $user = User::where('email', 'registration@example.com')->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertFalse($user->hasVerifiedEmail());
        $this->assertNotSame($sessionId, session()->getId());
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('buyer_profiles', ['user_id' => $user->id]);
        $this->assertDatabaseHas('seller_profiles', ['user_id' => $user->id]);

        $this->get('/verify-email')->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/VerifyEmail')
                ->where('status', 'verification-link-failed')
                ->where('errors.email', __('verification.registration_failed')));
        $this->get('/deals')->assertRedirect(route('verification.notice'));
    }

    public function test_a_failed_email_does_not_allow_creating_a_duplicate_account(): void
    {
        Notification::shouldReceive('send')->once()
            ->andThrow(new TransportException('The email provider is unavailable.'));

        $this->post('/register', $this->registrationData())
            ->assertRedirect(route('verification.notice'));
        $this->post('/logout')->assertRedirect('/');

        $this->from('/register')->post('/register', $this->registrationData())
            ->assertRedirect('/register')
            ->assertSessionHasErrors('email');

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('buyer_profiles', 1);
        $this->assertDatabaseCount('seller_profiles', 1);
        $this->assertGuest();
    }

    public function test_verification_email_can_be_retried_after_a_delivery_failure_without_bypassing_verification(): void
    {
        $user = User::factory()->unverified()->create();
        Notification::shouldReceive('send')->once()
            ->andThrow(new TransportException('The email provider is unavailable.'));

        $this->actingAs($user)->from('/verify-email')
            ->post('/email/verification-notification')
            ->assertRedirect('/verify-email')
            ->assertSessionHasErrors(['email' => __('verification.send_failed')]);
        $this->assertAuthenticatedAs($user);
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        Notification::fake();
        $this->post('/email/verification-notification')
            ->assertRedirect('/verify-email')
            ->assertSessionHasNoErrors()
            ->assertSessionHas('status', 'verification-link-sent');
        Notification::assertSentTo($user, VerifyEmail::class);
        $this->assertFalse($user->fresh()->hasVerifiedEmail());
        $this->get('/deals')->assertRedirect(route('verification.notice'));

        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)],
        );

        $this->get($verificationUrl)->assertRedirect('/dashboard?verified=1');
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
        $this->get('/deals')->assertOk();
    }

    public function test_registration_and_resend_failures_are_localized_in_arabic(): void
    {
        Notification::shouldReceive('send')->twice()
            ->andThrow(new TransportException('The email provider is unavailable.'));
        $this->withSession(['locale' => 'ar']);

        $this->post('/register', $this->registrationData())
            ->assertRedirect(route('verification.notice'))
            ->assertSessionHasErrors(['email' => trans('verification.registration_failed', [], 'ar')]);
        $this->assertAuthenticated();

        $this->postJson('/email/verification-notification')
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', trans('verification.send_failed', [], 'ar'));
        $this->assertFalse(User::where('email', 'registration@example.com')->sole()->hasVerifiedEmail());
    }

    private function registrationData(): array
    {
        return [
            'name' => 'Registration User',
            'email' => 'registration@example.com',
            'account_type' => 'both',
            'password' => 'test-password',
            'password_confirmation' => 'test-password',
        ];
    }
}
