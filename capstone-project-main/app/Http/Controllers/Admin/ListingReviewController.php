<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\LandingController;
use App\Models\AuditLog;
use App\Models\BusinessListing;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ListingReviewController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);

        $listings = BusinessListing::query()
            ->where('status', BusinessListing::STATUS_PENDING_REVIEW)
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text', 'seller:id,name,email'])
            ->oldest('submitted_at')
            ->paginate(15);

        return Inertia::render('Admin/Listings/Index', [
            'listings' => $listings->getCollection()->map(fn (BusinessListing $listing) => [
                ...LandingController::card($listing),
                'description' => $listing->description,
                'sellerName' => $listing->seller->name,
                'sellerEmail' => $listing->seller->email,
                'submittedAt' => $listing->submitted_at?->toDateTimeString(),
            ]),
            'total' => $listings->total(),
            'links' => $listings->linkCollection(),
        ]);
    }

    public function approve(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $listing = DB::transaction(function () use ($request, $listing) {
            $lockedListing = BusinessListing::query()->lockForUpdate()->findOrFail($listing->id);
            abort_unless($lockedListing->status === BusinessListing::STATUS_PENDING_REVIEW, 409);

            $lockedListing->update([
                'status' => BusinessListing::STATUS_PUBLISHED,
                'reviewed_at' => now(),
                'published_at' => now(),
                'moderation_notes' => null,
            ]);
            AuditLog::query()->create([
                'actor_id' => $request->user()->id,
                'action' => 'listing_approved',
                'subject_type' => BusinessListing::class,
                'subject_id' => $lockedListing->id,
                'metadata' => ['slug' => $lockedListing->slug],
                'created_at' => now(),
            ]);

            return $lockedListing->load('seller');
        });
        $listing->seller->notify(new MarketplaceActivityNotification('listing_approved', 'Your listing is live', ':listing is now published in the marketplace.', route('businesses.show', $listing), ['listing' => $listing->title]));

        return back()->with('success', __('The listing is now published.'));
    }

    public function reject(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        $validated = $request->validate(['reason' => ['required', 'string', 'min:8', 'max:2000']]);
        $listing = DB::transaction(function () use ($request, $listing, $validated) {
            $lockedListing = BusinessListing::query()->lockForUpdate()->findOrFail($listing->id);
            abort_unless($lockedListing->status === BusinessListing::STATUS_PENDING_REVIEW, 409);

            $lockedListing->update([
                'status' => BusinessListing::STATUS_REJECTED,
                'reviewed_at' => now(),
                'published_at' => null,
                'moderation_notes' => $validated['reason'],
            ]);
            AuditLog::query()->create([
                'actor_id' => $request->user()->id,
                'action' => 'listing_rejected',
                'subject_type' => BusinessListing::class,
                'subject_id' => $lockedListing->id,
                'metadata' => ['slug' => $lockedListing->slug],
                'created_at' => now(),
            ]);

            return $lockedListing->load('seller');
        });
        $listing->seller->notify(new MarketplaceActivityNotification('listing_changes_requested', 'Changes requested', 'Review notes were added to :listing.', route('seller.listings.edit', $listing), ['listing' => $listing->title]));

        return back()->with('success', __('The listing was returned to the seller with review notes.'));
    }
}
