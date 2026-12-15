<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusinessListing extends Model
{
    use SoftDeletes;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_PENDING_REVIEW = 'pending_review';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_PAUSED = 'paused';
    public const STATUS_SOLD = 'sold';
    public const STATUS_UNDER_OFFER = 'under_offer';

    protected $fillable = [
        'category_id', 'title', 'slug', 'description', 'city', 'region', 'country_code',
        'is_remote', 'asking_price', 'currency_code', 'monthly_revenue', 'monthly_expenses',
        'monthly_net_profit', 'business_age_years', 'reason_for_exit', 'assets_summary',
        'status', 'submitted_at', 'reviewed_at', 'published_at', 'moderation_notes',
    ];

    protected function casts(): array
    {
        return [
            'is_remote' => 'boolean',
            'asking_price' => 'decimal:2',
            'monthly_revenue' => 'decimal:2',
            'monthly_expenses' => 'decimal:2',
            'monthly_net_profit' => 'decimal:2',
            'business_age_years' => 'integer',
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id')->withTrashed();
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BusinessCategory::class, 'category_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(BusinessListingImage::class)->orderBy('sort_order');
    }

    public function favoritedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'listing_favorites')->withTimestamps();
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class, 'business_listing_id');
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class, 'business_listing_id');
    }

    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class, 'business_listing_id');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(ListingReport::class, 'business_listing_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }
}
