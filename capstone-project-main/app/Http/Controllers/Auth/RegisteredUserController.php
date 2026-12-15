<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'account_type' => ['required', 'in:buyer,seller,both'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $accountType = $request->string('account_type')->toString();
        $user = DB::transaction(function () use ($request, $accountType) {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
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

        $verificationMailFailed = false;

        try {
            event(new Registered($user));
        } catch (TransportExceptionInterface $exception) {
            report($exception);
            $verificationMailFailed = true;
        }

        Auth::login($user);
        $request->session()->regenerate();

        if ($verificationMailFailed) {
            return redirect()->route('verification.notice')
                ->with('status', 'verification-link-failed')
                ->withErrors(['email' => __('verification.registration_failed')]);
        }

        return redirect(route('dashboard', absolute: false));
    }
}
