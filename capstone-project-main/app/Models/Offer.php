<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Offer extends Model
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_COUNTERED = 'countered';
    public const STATUS_ACCEPTED = 'accepted';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_WITHDRAWN = 'withdrawn';

    protected $fillable = ['business_listing_id', 'buyer_id', 'seller_id', 'amount', 'currency_code', 'terms', 'status', 'expires_at', 'responded_at'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'expires_at' => 'datetime', 'responded_at' => 'datetime'];
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(BusinessListing::class, 'business_listing_id')->withTrashed();
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id')->withTrashed();
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id')->withTrashed();
    }

    public function revisions(): HasMany
    {
        return $this->hasMany(OfferRevision::class)->oldest();
    }

    public function conversation(): HasOne
    {
        return $this->hasOne(Conversation::class, 'business_listing_id', 'business_listing_id')
            ->where('buyer_id', $this->buyer_id)
            ->where('seller_id', $this->seller_id);
    }

    public function deal(): HasOne
    {
        return $this->hasOne(Deal::class);
    }
}
