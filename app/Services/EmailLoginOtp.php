<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\LoginOtpNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class EmailLoginOtp
{
    public const EXPIRE_MINUTES = 10;

    private const MAX_ATTEMPTS = 5;

    public function send(User $user): string
    {
        $key = $this->key($user);
        $result = Cache::lock($key.':lock', 30)->get(function () use ($user, $key) {
            $throttleKey = $key.':send';

            if (RateLimiter::tooManyAttempts($throttleKey, 1)) {
                throw ValidationException::withMessages([
                    'email' => __('otp.throttled', ['seconds' => RateLimiter::availableIn($throttleKey)]),
                ]);
            }

            $otp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $challenge = Str::random(64);

            try {
                // Synchronous delivery reports SMTP failures before showing success.
                $user->notify(new LoginOtpNotification($otp));
            } catch (TransportExceptionInterface $exception) {
                report($exception);

                throw ValidationException::withMessages(['email' => __('otp.send_failed')]);
            }

            Cache::put($key, [
                'email' => $user->email,
                'challenge' => $challenge,
                'hash' => Hash::make($otp),
                'attempts' => 0,
                'expires_at' => now()->addMinutes(self::EXPIRE_MINUTES)->timestamp,
            ], now()->addMinutes(self::EXPIRE_MINUTES));

            RateLimiter::hit($throttleKey, 60);

            return $challenge;
        });

        if ($result === false) {
            throw ValidationException::withMessages(['email' => __('otp.busy')]);
        }

        return $result;
    }

    public function verify(User $user, string $challenge, string $otp): void
    {
        $key = $this->key($user);
        $result = Cache::lock($key.':lock', 30)->get(function () use ($user, $key, $challenge, $otp) {
            $stored = Cache::get($key);

            if (! $stored || $stored['expires_at'] <= now()->timestamp
                || $stored['email'] !== $user->email
                || ! hash_equals($stored['challenge'], $challenge)) {
                throw ValidationException::withMessages(['otp' => __('otp.expired')]);
            }

            if (! Hash::check($otp, $stored['hash'])) {
                $stored['attempts']++;

                if ($stored['attempts'] >= self::MAX_ATTEMPTS) {
                    Cache::forget($key);

                    throw ValidationException::withMessages(['otp' => __('otp.attempts')]);
                }

                Cache::put($key, $stored, Carbon::createFromTimestamp($stored['expires_at']));

                throw ValidationException::withMessages(['otp' => __('otp.invalid')]);
            }

            // Consume under the same lock so simultaneous requests cannot reuse it.
            Cache::forget($key);

            return true;
        });

        if ($result === false) {
            throw ValidationException::withMessages(['otp' => __('otp.busy')]);
        }
    }

    private function key(User $user): string
    {
        return 'email-login-otp:'.$user->getAuthIdentifier();
    }
}
