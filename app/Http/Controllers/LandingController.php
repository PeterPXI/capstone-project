<?php

namespace App\Http\Controllers;

use App\Models\BusinessCategory;
use App\Models\BusinessListing;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        if ($request->user()) {
            return redirect()->route('dashboard');
        }

        $listings = BusinessListing::published()
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text'])
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(fn (BusinessListing $listing) => $this->card($listing));

        return Inertia::render('Welcome', [
            'canLogin' => true,
            'canRegister' => true,
            'listings' => $listings,
            'categories' => BusinessCategory::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug']),
            'savedListingIds' => $request->user()?->favoriteListings()->pluck('business_listings.id')->all() ?? [],
        ]);
    }

    public static function card(BusinessListing $listing): array
    {
        $image = $listing->images->first();

        return [
            'id' => $listing->id,
            'slug' => $listing->slug,
            'name' => $listing->title,
            'category' => $listing->category?->name ?? 'Other',
            'city' => $listing->city,
            'region' => $listing->region ?? $listing->country_code,
            'countryCode' => $listing->country_code,
            'isRemote' => (bool) $listing->is_remote,
            'price' => (float) $listing->asking_price,
            'currencyCode' => $listing->currency_code,
            'revenue' => $listing->monthly_revenue !== null ? (float) $listing->monthly_revenue : null,
            'profit' => $listing->monthly_net_profit !== null ? (float) $listing->monthly_net_profit : null,
            'age' => $listing->business_age_years !== null ? "{$listing->business_age_years} years operating" : 'Established business',
            'image' => $image ? route('listing-images.show', $image->id) : null,
            'imageAlt' => $image?->alt_text ?? $listing->title,
            'label' => null,
        ];
    }
}
