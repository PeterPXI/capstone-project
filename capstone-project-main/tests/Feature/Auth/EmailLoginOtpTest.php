<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\LoginOtpNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class EmailLoginOtpTest extends TestCase
{
    use RefreshDatabase;

    public function test_requesting_a_code_sends_email_and_keeps_the_user_signed_out(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);

        $this->assertMatchesRegularExpression('/^[0-9]{6}$/', $otp);
        $this->assertGuest();
        $this->get('/forgot-password/otp')->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/VerifyLoginOtp')
                ->where('email', $user->email)
                ->missing('otp'));
    }

    public function test_a_correct_code_signs_in_the_pending_account_and_verifies_its_email(): void
    {
        $user = User::factory()->unverified()->create();
        $password = $user->password;
        $otp = $this->requestCode($user);
        $sessionId = session()->getId();

        $this->post('/forgot-password/otp', ['otp' => $otp])
            ->assertSessionHasNoErrors()
            ->assertSessionMissing('login_otp')
            ->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs($user);
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
        $this->assertSame($password, $user->fresh()->password);
        $this->assertNotSame($sessionId, session()->getId());
    }

    public function test_an_incorrect_code_shows_an_error_and_cannot_sign_in(): void
    {
        $user = User::factory()->unverified()->create();
        $otp = $this->requestCode($user);

        $this->from('/forgot-password/otp')
            ->post('/forgot-password/otp', ['otp' => $this->differentCode($otp)])
            ->assertRedirect('/forgot-password/otp')
            ->assertSessionHasErrors('otp');

        $this->assertGuest();
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        $this->post('/forgot-password/otp', ['otp' => $otp])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($user);
    }

    public function test_the_code_expires_after_ten_minutes(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);

        $this->travel(10)->minutes();

        $this->post('/forgot-password/otp', ['otp' => $otp])
            ->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_a_code_with_leading_zeros_can_sign_in(): void
    {
        $user = User::factory()->create();
        $this->requestCode($user);
        $key = 'email-login-otp:'.$user->id;
        $stored = Cache::get($key);
        $stored['hash'] = Hash::make('001234');
        Cache::put($key, $stored, now()->addMinutes(10));

        $this->post('/forgot-password/otp', ['otp' => '001234'])
            ->assertSessionHasNoErrors();

        $this->assertAuthenticatedAs($user);
    }

    public function test_five_incorrect_attempts_invalidate_the_code(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post('/forgot-password/otp', ['otp' => $this->differentCode($otp)])
                ->assertSessionHasErrors('otp');
            $this->assertGuest();
        }

        $this->post('/forgot-password/otp', ['otp' => $otp])
            ->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_resending_too_soon_does_not_replace_the_original_code(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasErrors('email');

        Notification::assertSentToTimes($user, LoginOtpNotification::class, 1);
        $this->post('/forgot-password/otp', ['otp' => $otp])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($user);
    }

    public function test_resending_after_the_cooldown_invalidates_the_previous_code(): void
    {
        $user = User::factory()->create();
        $oldOtp = $this->requestCode($user);
        $oldPending = session('login_otp');

        $this->travel(61)->seconds();
        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('password.otp'));

        Notification::assertSentToTimes($user, LoginOtpNotification::class, 2);
        $newPending = session('login_otp');
        $newOtp = Notification::sent($user, LoginOtpNotification::class)->last()->otp;
        $this->withSession(['login_otp' => $oldPending])
            ->post('/forgot-password/otp', ['otp' => $oldOtp])->assertSessionHasErrors('otp');
        $this->assertGuest();

        $this->withSession(['login_otp' => $newPending])
            ->post('/forgot-password/otp', ['otp' => $newOtp])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($user);
    }

    public function test_the_otp_screen_requires_a_pending_email_request(): void
    {
        $this->get('/forgot-password/otp')->assertRedirect(route('password.request'));
        $this->post('/forgot-password/otp', ['otp' => '123456'])->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_an_unknown_email_cannot_request_a_sign_in_code(): void
    {
        Notification::fake();

        $this->post('/forgot-password', ['email' => 'unknown@example.com'])
            ->assertSessionHasErrors('email')
            ->assertSessionMissing('login_otp');

        Notification::assertNothingSent();
        $this->assertGuest();
    }

    public function test_changing_the_email_in_the_verification_request_cannot_change_the_account(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $otp = $this->requestCode($user);

        $this->post('/forgot-password/otp', ['otp' => $otp, 'email' => $other->email])
            ->assertSessionHasNoErrors();

        $this->assertAuthenticatedAs($user);
    }

    public function test_an_account_deleted_after_the_code_is_sent_cannot_sign_in(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);
        $user->delete();

        $this->post('/forgot-password/otp', ['otp' => $otp])->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_changing_an_accounts_email_invalidates_a_code_sent_to_the_old_address(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);
        $user->update(['email' => 'changed@example.com']);

        $this->post('/forgot-password/otp', ['otp' => $otp])->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_a_used_code_cannot_be_replayed_even_with_the_original_pending_session(): void
    {
        $user = User::factory()->create();
        $otp = $this->requestCode($user);
        $pending = session('login_otp');

        $this->post('/forgot-password/otp', ['otp' => $otp])->assertSessionHasNoErrors();
        $this->post('/logout')->assertRedirect('/');

        $this->withSession(['login_otp' => $pending])
            ->post('/forgot-password/otp', ['otp' => $otp])
            ->assertSessionHasErrors('otp');

        $this->assertGuest();
    }

    public function test_a_pending_challenge_from_another_session_cannot_use_a_new_code(): void
    {
        $user = User::factory()->create();
        $this->requestCode($user);
        $oldPending = session('login_otp');

        $this->travel(61)->seconds();
        $this->post('/forgot-password', ['email' => $user->email])->assertSessionHasNoErrors();
        $newPending = session('login_otp');
        $newOtp = Notification::sent($user, LoginOtpNotification::class)->last()->otp;

        $this->withSession(['login_otp' => $oldPending])
            ->post('/forgot-password/otp', ['otp' => $newOtp])
            ->assertSessionHasErrors('otp');
        $this->assertGuest();

        $this->withSession(['login_otp' => $newPending])
            ->post('/forgot-password/otp', ['otp' => $newOtp])
            ->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($user);
    }

    public function test_mail_delivery_failure_does_not_leave_a_usable_pending_code(): void
    {
        $user = User::factory()->create();
        Notification::shouldReceive('send')->once()
            ->andThrow(new TransportException('The email provider is unavailable.'));

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasErrors('email')
            ->assertSessionMissing('login_otp');

        $this->assertGuest();
        $this->assertNull(Cache::get('email-login-otp:'.$user->id));
    }

    public function test_sign_in_mail_and_incorrect_code_errors_follow_the_selected_arabic_language(): void
    {
        $user = User::factory()->create();
        $this->withCredentials()->withCookie('dealexit_locale', 'ar');
        $otp = $this->requestCode($user);
        $notification = Notification::sent($user, LoginOtpNotification::class)->last();
        $message = $notification->toMail($user);

        $this->assertSame('رمز تسجيل الدخول إلى DealExit', $message->subject);
        $this->assertContains('**'.$otp.'**', $message->introLines);
        $this->assertContains('تنتهي صلاحية الرمز بعد 10 دقائق، ويمكن استخدامه مرة واحدة فقط. لا تشاركه مع أي شخص.', $message->introLines);

        $this->postJson('/forgot-password/otp', ['otp' => $this->differentCode($otp)])
            ->assertUnprocessable()
            ->assertJsonPath('errors.otp.0', 'الرمز غير صحيح. أدخل الرمز المكوّن من ٦ أرقام المرسل إلى بريدك الإلكتروني.');

        $this->assertGuest();
    }

    private function requestCode(User $user): string
    {
        Notification::fake();

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('password.otp'));

        Notification::assertSentTo($user, LoginOtpNotification::class);

        return Notification::sent($user, LoginOtpNotification::class)->last()->otp;
    }

    private function differentCode(string $otp): string
    {
        return $otp === '000000' ? '111111' : '000000';
    }
}
