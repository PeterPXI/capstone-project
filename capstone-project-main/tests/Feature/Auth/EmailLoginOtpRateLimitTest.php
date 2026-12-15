<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\LoginOtpNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailLoginOtpRateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_too_many_code_requests_show_an_email_field_error_instead_of_a_429_page(): void
    {
        $this->freezeTime();
        Notification::fake();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->from('/forgot-password')
                ->post('/forgot-password', ['email' => 'unknown@example.com'])
                ->assertRedirect('/forgot-password')
                ->assertSessionHasErrors(['email' => __('passwords.user')]);
        }

        $this->post('/forgot-password', ['email' => 'unknown@example.com'])
            ->assertRedirect('/forgot-password')
            ->assertSessionHasErrors(['email' => __('otp.throttled', ['seconds' => 60])]);

        Notification::assertNothingSent();
        $this->assertGuest();
    }

    public function test_the_request_limit_error_uses_the_selected_arabic_language(): void
    {
        $this->freezeTime();
        $this->withSession(['locale' => 'ar']);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/forgot-password', ['email' => 'unknown@example.com'])
                ->assertUnprocessable();
        }

        $this->postJson('/forgot-password', ['email' => 'unknown@example.com'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'يرجى الانتظار 60 ثانية قبل طلب رمز آخر.');

        $this->assertGuest();
    }

    public function test_exhausting_code_requests_does_not_block_verifying_an_already_sent_code(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasNoErrors();
        $otp = Notification::sent($user, LoginOtpNotification::class)->sole()->otp;

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->from('/forgot-password/otp')
                ->post('/forgot-password', ['email' => 'unknown@example.com'])
                ->assertRedirect('/forgot-password/otp')
                ->assertSessionHasErrors('email');
        }

        $this->post('/forgot-password/otp', ['otp' => $otp])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs($user);
    }

    public function test_too_many_verification_requests_show_an_otp_field_error_instead_of_a_429_page(): void
    {
        $this->freezeTime();

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $this->from('/forgot-password/otp')
                ->post('/forgot-password/otp', ['otp' => '123456'])
                ->assertRedirect('/forgot-password/otp')
                ->assertSessionHasErrors(['otp' => __('otp.expired')]);
        }

        $this->post('/forgot-password/otp', ['otp' => '123456'])
            ->assertRedirect('/forgot-password/otp')
            ->assertSessionHasErrors(['otp' => __('otp.throttled', ['seconds' => 60])]);

        $this->assertGuest();
    }

    public function test_requesting_a_code_works_again_after_the_rate_limit_expires(): void
    {
        $this->freezeTime();
        Notification::fake();
        $user = User::factory()->create();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post('/forgot-password', ['email' => 'unknown@example.com'])
                ->assertSessionHasErrors('email');
        }

        $this->from('/forgot-password')
            ->post('/forgot-password', ['email' => $user->email])
            ->assertRedirect('/forgot-password')
            ->assertSessionHasErrors('email');
        Notification::assertNothingSent();

        $this->travel(61)->seconds();

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('password.otp'));

        Notification::assertSentToTimes($user, LoginOtpNotification::class, 1);
        $this->assertGuest();
    }
}
