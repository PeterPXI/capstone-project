<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BusinessListing;
use App\Models\BusinessCategory;
use App\Models\Deal;
use App\Models\ListingReport;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);

        $start = now()->subDays(13)->startOfDay();
        $days = collect(range(0, 13))->map(fn (int $offset) => $start->copy()->addDays($offset)->toDateString());
        $series = collect([
            'Accounts' => User::class,
            'Listings' => BusinessListing::class,
            'Offers' => \App\Models\Offer::class,
            'Deals' => Deal::class,
        ])->mapWithKeys(function (string $model, string $label) use ($start, $days) {
            $counts = $model::query()->where('created_at', '>=', $start)
                ->selectRaw('DATE(created_at) as day, COUNT(*) as total')
                ->groupBy('day')
                ->pluck('total', 'day');

            return [$label => $days->map(fn (string $day) => (int) ($counts[$day] ?? 0))->all()];
        });

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'users' => User::query()->count(),
                'listings' => BusinessListing::query()->count(),
                'pendingListings' => BusinessListing::query()->where('status', BusinessListing::STATUS_PENDING_REVIEW)->count(),
                'openReports' => ListingReport::query()->where('status', 'open')->count(),
                'deals' => Deal::query()->count(),
                'categories' => BusinessCategory::query()->count(),
            ],
            'activity' => AuditLog::query()->with('actor:id,name')->latest('created_at')->limit(12)->get()->map(fn (AuditLog $log) => [
                'action' => $log->action,
                'actor' => $log->actor?->name ?? 'System',
                'subject' => class_basename($log->subject_type ?? 'Record'),
                'occurredAt' => $log->created_at?->toDateTimeString(),
            ]),
            'analytics' => [
                'labels' => $days->map(fn (string $day) => Carbon::parse($day)->format('M j'))->all(),
                'series' => $series,
            ],
        ]);
    }
}
