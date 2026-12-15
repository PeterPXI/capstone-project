<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\EmailLoginOtp;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    public function store(Request $request, EmailLoginOtp $codes): RedirectResponse
    {
        if (is_string($request->input('email'))) {
            $request->merge(['email' => strtolower(trim($request->input('email')))]);
        }

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user) {
            throw ValidationException::withMessages(['email' => __('passwords.user')]);
        }

        $challenge = $codes->send($user);

        $request->session()->put('login_otp', [
            'user_id' => $user->id,
            'email' => $user->email,
            'challenge' => $challenge,
        ]);

        return redirect()->route('password.otp')
            ->with('status', __('otp.sent'));
    }

    public function showOtp(Request $request): Response|RedirectResponse
    {
        $pending = $request->session()->get('login_otp');

        if (! $pending) {
            return redirect()->route('password.request');
        }

        return Inertia::render('Auth/VerifyLoginOtp', [
            'email' => $pending['email'],
            'status' => session('status'),
        ]);
    }

    public function verifyOtp(Request $request, EmailLoginOtp $codes): RedirectResponse
    {
        $data = $request->validate([
            'otp' => ['required', 'string', 'regex:/\A[0-9]{6}\z/'],
        ], [
            'otp.required' => __('otp.invalid'),
            'otp.string' => __('otp.invalid'),
            'otp.regex' => __('otp.invalid'),
        ]);

        $pending = $request->session()->get('login_otp');
        $user = $pending
            ? User::whereKey($pending['user_id'])->where('email', $pending['email'])->first()
            : null;

        if (! $user) {
            throw ValidationException::withMessages(['otp' => __('otp.expired')]);
        }

        $codes->verify($user, $pending['challenge'], $data['otp']);

        $request->session()->forget('login_otp');

        // Receiving the correct code proves ownership of this email address.
        if (! $user->hasVerifiedEmail() && $user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
