<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\ListingReport;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ListingReportReviewController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);
        $reports = ListingReport::query()
            ->with(['listing:id,slug,title,status', 'reporter:id,name,email'])
            ->latest()
            ->paginate(20);

        return Inertia::render('Admin/Reports/Index', [
            'reports' => $reports->getCollection()->map(fn (ListingReport $report) => [
                'id' => $report->id,
                'listingSlug' => $report->listing->slug,
                'listingTitle' => $report->listing->title,
                'listingStatus' => $report->listing->status,
                'reporter' => $report->reporter?->name ?? 'Account removed',
                'reporterEmail' => $report->reporter?->email,
                'reason' => $report->reason_code,
                'details' => $report->details,
                'status' => $report->status,
                'resolution' => $report->resolution,
                'createdAt' => $report->created_at->toDateTimeString(),
            ]),
            'links' => $reports->linkCollection(),
        ]);
    }

    public function resolve(Request $request, ListingReport $report): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $data = $request->validate([
            'status' => ['required', 'in:resolved,dismissed'],
            'resolution' => ['required', 'string', 'min:5', 'max:2000'],
            'unpublish_listing' => ['required', 'boolean'],
        ]);

        $resolvedReport = DB::transaction(function () use ($request, $report, $data) {
            $lockedReport = ListingReport::query()->lockForUpdate()->findOrFail($report->id);
            abort_unless($lockedReport->status === 'open', 409);
            $lockedReport->update([
                'status' => $data['status'],
                'resolution' => $data['resolution'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);
            if ($data['unpublish_listing']) {
                $lockedReport->listing()->update([
                    'status' => 'paused',
                    'published_at' => null,
                    'reviewed_at' => now(),
                    'moderation_notes' => $data['resolution'],
                ]);
            }
            AuditLog::query()->create([
                'actor_id' => $request->user()->id,
                'action' => 'listing_report_'.$data['status'],
                'subject_type' => ListingReport::class,
                'subject_id' => $lockedReport->id,
                'metadata' => ['listing_id' => $lockedReport->business_listing_id, 'unpublished' => $data['unpublish_listing']],
                'created_at' => now(),
            ]);

            return $lockedReport;
        });

        if ($data['unpublish_listing'] && ! $resolvedReport->listing->seller->trashed()) {
            $resolvedReport->listing->seller->notify(new MarketplaceActivityNotification(
                'listing_paused',
                'Listing paused after review',
                ':listing was paused. Review details are available in your seller workspace.',
                route('seller.listings.index'),
                ['listing' => $resolvedReport->listing->title],
            ));
        }

        return back()->with('success', __('The report review was recorded.'));
    }
}
