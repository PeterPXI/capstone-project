<?php

namespace App\Http\Controllers;

use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $notifications = $request->user()->notifications()->latest()->paginate(25);
        $request->user()->unreadNotifications()->whereIn('id', $notifications->getCollection()->pluck('id'))->update(['read_at' => now()]);

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications->getCollection()->map(fn ($notification) => [
                'id' => $notification->id,
                'activity' => $notification->data['activity'] ?? 'activity',
                'title' => MarketplaceActivityNotification::localizedData($notification->data)['title'],
                'body' => MarketplaceActivityNotification::localizedData($notification->data)['body'],
                'url' => $notification->data['url'] ?? route('dashboard'),
                'createdAt' => $notification->created_at->toDateTimeString(),
                'readAt' => $notification->read_at?->toDateTimeString() ?? now()->toDateTimeString(),
            ]),
            'links' => $notifications->linkCollection(),
        ]);
    }

    public function read(Request $request, string $notification): RedirectResponse
    {
        $request->user()->unreadNotifications()->whereKey($notification)->update(['read_at' => now()]);

        return back();
    }
}
