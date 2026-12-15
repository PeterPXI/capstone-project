<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecommendationController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user->is_buyer, 403);
        $profile = $user->buyerProfile;
        $preferences = $profile?->preferences ?? [];
        $categories = array_values(array_filter($preferences['category_slugs'] ?? []));
        $country = $profile?->preferred_country_code;
        $region = trim((string) $profile?->preferred_region);
        $currency = $profile?->budget_currency_code;
        $minimum = $profile?->minimum_budget !== null ? (float) $profile->minimum_budget : null;
        $maximum = $profile?->maximum_budget !== null ? (float) $profile->maximum_budget : null;
        $hasBudget = $currency && ($minimum !== null || $maximum !== null);
        $hasPreferences = $categories !== [] || $country || $region !== '' || $hasBudget;

        $scoreParts = [];
        $bindings = [];
        $maxScore = 0;
        if ($categories !== []) {
            $scoreParts[] = 'CASE WHEN business_categories.slug IN ('.implode(',', array_fill(0, count($categories), '?')).') THEN 40 ELSE 0 END';
            array_push($bindings, ...$categories);
            $maxScore += 40;
        }
        if ($country) {
            $scoreParts[] = 'CASE WHEN business_listings.country_code = ? THEN 25 ELSE 0 END';
            $bindings[] = strtoupper($country);
            $maxScore += 25;
        }
        if ($region !== '') {
            $scoreParts[] = 'CASE WHEN LOWER(COALESCE(business_listings.region, business_listings.city)) LIKE ? THEN 10 ELSE 0 END';
            $bindings[] = '%'.mb_strtolower($region).'%';
            $maxScore += 10;
        }
        if ($hasBudget) {
            $condition = 'business_listings.currency_code = ?';
            $bindings[] = strtoupper($currency);
            if ($minimum !== null) {
                $condition .= ' AND business_listings.asking_price >= ?';
                $bindings[] = $minimum;
            }
            if ($maximum !== null) {
                $condition .= ' AND business_listings.asking_price <= ?';
                $bindings[] = $maximum;
            }
            $scoreParts[] = "CASE WHEN {$condition} THEN 25 ELSE 0 END";
            $maxScore += 25;
        }

        $query = BusinessListing::published()
            ->leftJoin('business_categories', 'business_categories.id', '=', 'business_listings.category_id')
            ->select('business_listings.*')
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text']);
        if ($scoreParts !== []) {
            $query->selectRaw('('.implode(' + ', $scoreParts).') as match_score', $bindings)->orderByDesc('match_score');
        }
        $listings = $query->latest('business_listings.published_at')->paginate(12)->withQueryString();

        return Inertia::render('Recommendations/Index', [
            'listings' => [
                'data' => $listings->getCollection()->map(function (BusinessListing $listing) use ($hasPreferences, $maxScore, $categories, $country, $region, $currency, $minimum, $maximum) {
                    $reasons = [];
                    if ($categories !== [] && in_array($listing->category?->slug, $categories, true)) {
                        $reasons[] = __('Matches a category you selected');
                    }
                    if ($country && strtoupper($listing->country_code) === strtoupper($country)) {
                        $reasons[] = __('In your preferred country');
                    }
                    if ($region !== '' && str_contains(mb_strtolower($listing->region ?? $listing->city), mb_strtolower($region))) {
                        $reasons[] = __('Matches your preferred region');
                    }
                    $price = (float) $listing->asking_price;
                    if ($currency && $listing->currency_code === strtoupper($currency)
                        && ($minimum === null || $price >= $minimum)
                        && ($maximum === null || $price <= $maximum)) {
                        $reasons[] = __('Asking price is within your budget');
                    }
                    $score = $hasPreferences && $maxScore > 0
                        ? (int) round(((int) ($listing->match_score ?? 0) / $maxScore) * 100)
                        : null;

                    return [
                        ...LandingController::card($listing),
                        'matchScore' => $score,
                        'matchReasons' => $reasons,
                    ];
                }),
                'links' => $listings->linkCollection(),
            ],
            'hasPreferences' => $hasPreferences,
            'savedListingIds' => $user->favoriteListings()->pluck('business_listings.id')->all(),
            'criteria' => [
                'categories' => $categories,
                'country' => $country,
                'region' => $region,
                'currency' => $currency,
                'minimumBudget' => $minimum,
                'maximumBudget' => $maximum,
            ],
        ]);
    }
}
