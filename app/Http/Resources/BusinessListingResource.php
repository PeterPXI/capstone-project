<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BusinessListingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category?->only(['name', 'slug']),
            'location' => [
                'city' => $this->city,
                'region' => $this->region,
                'country_code' => $this->country_code,
                'is_remote' => $this->is_remote,
            ],
            'asking_price' => ['amount' => (float) $this->asking_price, 'currency' => $this->currency_code],
            'financials' => [
                'monthly_revenue' => $this->monthly_revenue !== null ? (float) $this->monthly_revenue : null,
                'monthly_expenses' => $this->monthly_expenses !== null ? (float) $this->monthly_expenses : null,
                'monthly_net_profit' => $this->monthly_net_profit !== null ? (float) $this->monthly_net_profit : null,
            ],
            'business_age_years' => $this->business_age_years,
            'reason_for_exit' => $this->reason_for_exit,
            'assets_summary' => $this->assets_summary,
            'images' => $this->images->map(fn ($image) => [
                'url' => route('listing-images.show', $image->id),
                'alt' => $image->alt_text ?? $this->title,
            ]),
            'published_at' => $this->published_at?->toIso8601String(),
        ];
    }
}
