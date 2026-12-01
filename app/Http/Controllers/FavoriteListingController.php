<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class FavoriteListingController extends Controller
{
    public function store(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 404);

        $request->user()->favoriteListings()->syncWithoutDetaching([$listing->id]);

        return back();
    }

    public function destroy(Request $request, BusinessListing $listing): RedirectResponse
    {
        $request->user()->favoriteListings()->detach($listing->id);

        return back();
    }
}
