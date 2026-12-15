<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Deal;
use App\Models\Offer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceMonitoringController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);
        $offers = Offer::query()->with(['listing:id,slug,title', 'buyer:id,name,email', 'seller:id,name,email'])->latest()->paginate(20, ['*'], 'offers_page');
        $deals = Deal::query()->with(['listing:id,slug,title', 'buyer:id,name,email', 'seller:id,name,email'])->latest()->paginate(20, ['*'], 'deals_page');

        return Inertia::render('Admin/Transactions/Index', [
            'offers' => $offers->getCollection()->map(fn (Offer $offer) => [
                'id' => $offer->id,
                'listingTitle' => $offer->listing->title,
                'listingSlug' => $offer->listing->slug,
                'buyer' => $offer->buyer->name,
                'seller' => $offer->seller->name,
                'amount' => (float) $offer->amount,
                'currency' => $offer->currency_code,
                'status' => $offer->status,
                'updatedAt' => $offer->updated_at->toDateTimeString(),
            ]),
            'deals' => $deals->getCollection()->map(fn (Deal $deal) => [
                'id' => $deal->id,
                'listingTitle' => $deal->listing->title,
                'listingSlug' => $deal->listing->slug,
                'buyer' => $deal->buyer->name,
                'seller' => $deal->seller->name,
                'amount' => (float) $deal->agreed_amount,
                'currency' => $deal->currency_code,
                'status' => $deal->status,
                'updatedAt' => $deal->updated_at->toDateTimeString(),
            ]),
            'offerCounts' => Offer::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'dealCounts' => Deal::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'offerLinks' => $offers->linkCollection(),
            'dealLinks' => $deals->linkCollection(),
        ]);
    }
}
