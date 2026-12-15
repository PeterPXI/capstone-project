<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BusinessListingImage extends Model
{
    protected $fillable = ['path', 'alt_text', 'sort_order'];

    public function listing(): BelongsTo
    {
        return $this->belongsTo(BusinessListing::class, 'business_listing_id')->withTrashed();
    }
}
