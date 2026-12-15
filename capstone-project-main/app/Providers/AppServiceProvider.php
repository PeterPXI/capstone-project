<?php

namespace App\Providers;

use App\Models\BusinessListing;
use App\Policies\BusinessListingPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\ValidationException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(BusinessListing::class, BusinessListingPolicy::class);

        foreach (['login-otp-send' => [5, 'email'], 'login-otp-verify' => [10, 'otp']] as $name => [$attempts, $field]) {
            RateLimiter::for($name, fn (Request $request) => Limit::perMinute($attempts)
                ->by($request->ip())
                ->response(function (Request $request, array $headers) use ($field) {
                    throw ValidationException::withMessages([
                        $field => __('otp.throttled', ['seconds' => $headers['Retry-After']]),
                    ]);
                }));
        }

        Vite::prefetch(concurrency: 3);
    }
}
