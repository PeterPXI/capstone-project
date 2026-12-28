<?php

namespace App\Http\Controllers;

use App\Models\BusinessCategory;
use App\Models\BusinessListing;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BusinessListingController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'exists:business_categories,slug'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'gte:min_price'],
            'min_revenue' => ['nullable', 'numeric', 'min:0'],
            'max_revenue' => ['nullable', 'numeric', 'min:0', 'gte:min_revenue'],
            'min_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999'],
            'max_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999', 'gte:min_profit'],
            'currency' => ['nullable', 'required_with:min_price,max_price,min_revenue,max_revenue,min_profit,max_profit', 'string', 'regex:/^[A-Z]{3}$/'],
            'sort' => ['nullable', 'in:newest,price_low,price_high,profit_high'],
        ]);

        $listings = BusinessListing::published()
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text'])
            ->when($filters['search'] ?? null, function ($query, string $search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($query) use ($escaped) {
                    $query->where('title', 'like', "%{$escaped}%")
                        ->orWhere('description', 'like', "%{$escaped}%")
                        ->orWhereHas('category', fn ($categoryQuery) => $categoryQuery->where('name', 'like', "%{$escaped}%"));
                });
            })
            ->when($filters['location'] ?? null, function ($query, string $location) {
                $escaped = addcslashes($location, '%_\\');
                $query->where(function ($query) use ($escaped) {
                    $query->where('city', 'like', "%{$escaped}%")
                        ->orWhere('region', 'like', "%{$escaped}%")
                        ->orWhere('country_code', 'like', "%{$escaped}%");
                });
            })
            ->when($filters['category'] ?? null, fn ($query, string $category) => $query->whereHas('category', fn ($q) => $q->where('slug', $category)))
            ->when($filters['currency'] ?? null, fn ($query, string $currency) => $query->where('currency_code', strtoupper($currency)))
            ->when(isset($filters['min_price']), fn ($query) => $query->where('asking_price', '>=', $filters['min_price']))
            ->when(isset($filters['max_price']), fn ($query) => $query->where('asking_price', '<=', $filters['max_price']))
            ->when(isset($filters['min_revenue']), fn ($query) => $query->where('monthly_revenue', '>=', $filters['min_revenue']))
            ->when(isset($filters['max_revenue']), fn ($query) => $query->where('monthly_revenue', '<=', $filters['max_revenue']))
            ->when(isset($filters['min_profit']), fn ($query) => $query->where('monthly_net_profit', '>=', $filters['min_profit']))
            ->when(isset($filters['max_profit']), fn ($query) => $query->where('monthly_net_profit', '<=', $filters['max_profit']))
            ->when(($filters['sort'] ?? 'newest') === 'price_low', fn ($query) => $query->orderBy('asking_price')->orderByDesc('published_at'))
            ->when(($filters['sort'] ?? 'newest') === 'price_high', fn ($query) => $query->orderByDesc('asking_price')->orderByDesc('published_at'))
            ->when(($filters['sort'] ?? 'newest') === 'profit_high', fn ($query) => $query->orderByDesc('monthly_net_profit')->orderByDesc('published_at'))
            ->when(($filters['sort'] ?? 'newest') === 'newest' || empty($filters['sort']), fn ($query) => $query->latest('published_at'))
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Businesses/Index', [
            'listings' => [
                'data' => $listings->getCollection()->map(fn (BusinessListing $listing) => LandingController::card($listing)),
                'links' => $listings->linkCollection(),
                'current_page' => $listings->currentPage(),
                'last_page' => $listings->lastPage(),
                'total' => $listings->total(),
            ],
            'categories' => BusinessCategory::query()->where('is_active', true)->orderBy('sort_order')->get(['name', 'slug']),
            'filters' => [
                ...$filters,
                'currency' => isset($filters['currency']) ? strtoupper($filters['currency']) : '',
            ],
            'savedListingIds' => $request->user()?->favoriteListings()->pluck('business_listings.id')->all() ?? [],
            'savedSearches' => $request->user()?->savedSearches()->latest()->get(['id', 'name', 'criteria']) ?? collect(),
        ]);
    }

    public function show(Request $request, BusinessListing $listing): Response
    {
        $isOwner = $request->user()?->id === $listing->seller_id;
        $isAdmin = (bool) $request->user()?->is_admin;
        $isPublished = $listing->status === BusinessListing::STATUS_PUBLISHED
            && $listing->published_at !== null
            && $listing->published_at->lte(now());
        abort_unless($isPublished || $isOwner || $isAdmin, 404);

        $listing->load(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text', 'seller:id,name']);

        if (! $isOwner && ! $isAdmin && $isPublished) {
            $listing->increment('view_count');
        }

        return Inertia::render('Businesses/Show', [
            'listing' => [
                ...LandingController::card($listing),
                'description' => $listing->description,
                'countryCode' => $listing->country_code,
                'isRemote' => $listing->is_remote,
                'monthlyExpenses' => $listing->monthly_expenses !== null ? (float) $listing->monthly_expenses : null,
                'reasonForExit' => $listing->reason_for_exit,
                'assetsSummary' => $listing->assets_summary,
                'images' => $listing->images->map(fn ($image) => [
                    'url' => route('listing-images.show', $image->id),
                    'alt' => $image->alt_text ?? $listing->title,
                ]),
                'owner' => $isOwner || $isAdmin ? $listing->seller->name : null,
                'status' => $listing->status,
            ],
            'isOwner' => $isOwner,
            'isSaved' => $request->user()?->favoriteListings()->where('business_listings.id', $listing->id)->exists() ?? false,
        ]);
    }
}
