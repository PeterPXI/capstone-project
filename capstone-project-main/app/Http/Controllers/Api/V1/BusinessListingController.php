<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\BusinessListingResource;
use App\Models\BusinessListing;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Validator;

class BusinessListingController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = Validator::make($request->query(), [
            'search' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'exists:business_categories,slug'],
            'currency' => ['nullable', 'required_with:min_price,max_price,min_revenue,max_revenue,min_profit,max_profit', 'string', 'regex:/^[A-Z]{3}$/'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'gte:min_price'],
            'min_revenue' => ['nullable', 'numeric', 'min:0'],
            'max_revenue' => ['nullable', 'numeric', 'min:0', 'gte:min_revenue'],
            'min_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999'],
            'max_profit' => ['nullable', 'numeric', 'between:-9999999999999,9999999999999', 'gte:min_profit'],
            'sort' => ['nullable', 'in:newest,price_low,price_high,profit_high'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ])->validate();

        $listings = BusinessListing::published()
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text'])
            ->when($filters['search'] ?? null, function ($query, string $search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($query) use ($escaped) {
                    $query->where('title', 'like', "%{$escaped}%")
                        ->orWhere('description', 'like', "%{$escaped}%")
                        ->orWhereHas('category', fn ($category) => $category->where('name', 'like', "%{$escaped}%"));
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
            ->paginate($filters['per_page'] ?? 20)
            ->withQueryString();

        return BusinessListingResource::collection($listings);
    }

    public function show(BusinessListing $listing): BusinessListingResource
    {
        abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 404);

        return new BusinessListingResource($listing->load(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text']));
    }
}
