<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use App\Models\ListingReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ListingReportController extends Controller
{
    public function store(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 404);
        abort_if($listing->seller_id === $request->user()->id, 403);

        if (ListingReport::query()->where('business_listing_id', $listing->id)->where('reporter_id', $request->user()->id)->where('status', 'open')->exists()) {
            throw ValidationException::withMessages([
                'details' => __('You already have an open report for this listing.'),
            ]);
        }

        $data = $request->validate([
            'reason_code' => ['required', 'in:misleading,duplicate,prohibited,contact_request,other'],
            'details' => ['nullable', 'string', 'max:2000'],
        ]);

        $listing->reports()->create([
            ...$data,
            'reporter_id' => $request->user()->id,
            'status' => 'open',
        ]);

        return back()->with('success', __('Your report was sent to the review team.'));
    }
}
