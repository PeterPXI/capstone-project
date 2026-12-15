<?php

namespace App\Http\Middleware;

use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'locale' => app()->getLocale(),
            'localeChosen' => $request->attributes->get('localeChosen', false),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'notifications' => fn () => $request->user() ? [
                'unreadCount' => $request->user()->unreadNotifications()->count(),
                'items' => $request->user()->unreadNotifications()->latest()->limit(5)->get()->map(fn ($notification) => [
                    'id' => $notification->id,
                    ...MarketplaceActivityNotification::localizedData($notification->data),
                    'createdAt' => $notification->created_at->toDateTimeString(),
                ]),
            ] : ['unreadCount' => 0, 'items' => []],
        ];
    }
}
