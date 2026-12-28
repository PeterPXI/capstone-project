<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GoogleAuthController extends Controller
{
    private const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
    private const TOKEN_URL = 'https://oauth2.googleapis.com/token';
    private const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

    public function redirect(Request $request): RedirectResponse
    {
        $clientId = (string) config('services.google.client_id');
        $clientSecret = (string) config('services.google.client_secret');
        $redirectUri = (string) (config('services.google.redirect') ?: route('auth.google.callback'));

        if ($clientId === '' || $clientSecret === '') {
            return redirect()->route('login')
                ->withErrors(['email' => __('Google sign-in is not configured yet.')]);
        }

        $accountType = $request->query('account_type', 'buyer');
        if (! in_array($accountType, ['buyer', 'seller', 'both'], true)) {
            $accountType = 'buyer';
        }

        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);
        $request->session()->put('google_oauth_account_type', $accountType);

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]);

        return redirect()->away(self::AUTH_URL.'?'.$query);
    }

    public function callback(Request $request): RedirectResponse
    {
        $expectedState = (string) $request->session()->pull('google_oauth_state', '');
        $accountType = (string) $request->session()->pull('google_oauth_account_type', 'buyer');
        if (! in_array($accountType, ['buyer', 'seller', 'both'], true)) {
            $accountType = 'buyer';
        }

        if ($request->filled('error')) {
            return redirect()->route('login')
                ->withErrors(['email' => __('Google sign-in was cancelled.')]);
        }

        $state = (string) $request->query('state', '');
        $code = (string) $request->query('code', '');

        if ($expectedState === '' || $state === '' || ! hash_equals($expectedState, $state) || $code === '') {
            return redirect()->route('login')
                ->withErrors(['email' => __('Invalid Google sign-in state. Please try again.')]);
        }

        $clientId = (string) config('services.google.client_id');
        $clientSecret = (string) config('services.google.client_secret');
        $redirectUri = (string) (config('services.google.redirect') ?: route('auth.google.callback'));

        $tokenResponse = Http::asForm()->timeout(15)->post(self::TOKEN_URL, [
            'code' => $code,
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'redirect_uri' => $redirectUri,
            'grant_type' => 'authorization_code',
        ]);

        if (! $tokenResponse->ok()) {
            return redirect()->route('login')
                ->withErrors(['email' => __('Could not complete Google sign-in. Please try again.')]);
        }

        $accessToken = (string) $tokenResponse->json('access_token', '');
        if ($accessToken === '') {
            return redirect()->route('login')
                ->withErrors(['email' => __('Could not complete Google sign-in. Please try again.')]);
        }

        $profileResponse = Http::withToken($accessToken)->timeout(15)->get(self::USERINFO_URL);
        if (! $profileResponse->ok()) {
            return redirect()->route('login')
                ->withErrors(['email' => __('Could not retrieve your Google account profile.')]);
        }

        $googleId = (string) $profileResponse->json('sub', '');
        $email = strtolower(trim((string) $profileResponse->json('email', '')));
        $name = trim((string) $profileResponse->json('name', ''));
        $avatar = (string) $profileResponse->json('picture', '');
        $emailVerified = (bool) $profileResponse->json('email_verified', false);

        if ($googleId === '' || $email === '' || ! $emailVerified) {
            return redirect()->route('login')
                ->withErrors(['email' => __('Your Google account email must be verified.')]);
        }

        $user = User::query()
            ->where('google_id', $googleId)
            ->orWhere('email', $email)
            ->first();

        if ($user) {
            $updates = [];
            if (! $user->google_id) {
                $updates['google_id'] = $googleId;
            }
            if ($avatar !== '' && $user->avatar_url !== $avatar) {
                $updates['avatar_url'] = $avatar;
            }
            if (! $user->email_verified_at) {
                $updates['email_verified_at'] = now();
            }
            if ($updates !== []) {
                $user->forceFill($updates)->save();
            }
        } else {
            $user = DB::transaction(function () use ($googleId, $email, $name, $avatar, $accountType) {
                $user = User::create([
                    'name' => $name !== '' ? $name : Str::before($email, '@'),
                    'email' => $email,
                    'google_id' => $googleId,
                    'avatar_url' => $avatar !== '' ? $avatar : null,
                    'email_verified_at' => now(),
                    'password' => Hash::make(Str::random(32)),
                    'is_buyer' => in_array($accountType, ['buyer', 'both'], true),
                    'is_seller' => in_array($accountType, ['seller', 'both'], true),
                ]);

                if ($user->is_buyer) {
                    $user->buyerProfile()->create();
                }

                if ($user->is_seller) {
                    $user->sellerProfile()->create();
                }

                return $user;
            });
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
