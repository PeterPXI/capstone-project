<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Deal extends Model
{
    public const STATUSES = ['in_progress', 'due_diligence', 'agreement', 'closing', 'completed', 'cancelled'];

    protected $fillable = ['offer_id', 'business_listing_id', 'buyer_id', 'seller_id', 'agreed_amount', 'currency_code', 'status', 'completed_at'];

    protected function casts(): array
    {
        return ['agreed_amount' => 'decimal:2', 'completed_at' => 'datetime'];
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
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

    public function events(): HasMany
    {
        return $this->hasMany(DealEvent::class)->orderBy('occurred_at');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(DealTask::class)->orderBy('due_at')->orderBy('created_at');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(DealDocument::class)->latest();
    }
}
