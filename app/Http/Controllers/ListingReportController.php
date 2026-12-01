<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use App\Models\ListingReport;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ListingReportController extends Controller
{
    public function store(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 404);
        abort_if($listing->seller_id === $request->user()->id, 403);
        abort_if(ListingReport::query()->where('business_listing_id', $listing->id)->where('reporter_id', $request->user()->id)->where('status', 'open')->exists(), 409);

        $data = $request->validate([
            'reason_code' => ['required', 'in:misleading,duplicate,prohibited,contact_request,other'],
            'details' => ['nullable', 'string', 'max:2000'],
        ]);

        ListingReport::query()->create([
            ...$data,
            'business_listing_id' => $listing->id,
            'reporter_id' => $request->user()->id,
            'status' => 'open',
        ]);

        return back()->with('success', 'Your report was sent to the review team.');
    }
}
