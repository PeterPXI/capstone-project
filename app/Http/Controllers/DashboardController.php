<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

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
        ]);
    }
}
