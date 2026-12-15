<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use App\Models\Offer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $recentOffers = Offer::query()
            ->where(fn ($query) => $query->where('buyer_id', $user->id)->orWhere('seller_id', $user->id))
            ->with('listing:id,title,slug')
            ->latest('updated_at')
            ->limit(4)
            ->get();

        return Inertia::render('Dashboard', [
            'stats' => [
                'listings' => $user->businessListings()->count(),
                'inReview' => $user->businessListings()->where('status', 'pending_review')->count(),
                'favorites' => $user->favoriteListings()->count(),
                'offersReceived' => $user->sellerOffers()->count(),
                'offersSent' => $user->buyerOffers()->count(),
                'deals' => $user->buyerDeals()->count() + $user->sellerDeals()->count(),
            ],
            'recentListings' => $user->businessListings()->with('category:id,name')->latest()->limit(5)->get([
                'id', 'category_id', 'title', 'slug', 'status', 'asking_price', 'currency_code', 'updated_at',
            ]),
            'savedListings' => $user->favoriteListings()
                ->published()
                ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text'])
                ->orderByDesc('listing_favorites.created_at')
                ->limit(3)
                ->get()
                ->map(fn (BusinessListing $listing) => LandingController::card($listing)),
            'recentOffers' => $recentOffers->map(fn (Offer $offer) => [
                'id' => $offer->id,
                'title' => $offer->listing->title,
                'amount' => (float) $offer->amount,
                'currencyCode' => $offer->currency_code,
                'status' => $offer->status,
                'needsResponse' => ($offer->seller_id === $user->id && $offer->status === Offer::STATUS_PENDING)
                    || ($offer->buyer_id === $user->id && $offer->status === Offer::STATUS_COUNTERED),
            ]),
        ]);
    }
}
