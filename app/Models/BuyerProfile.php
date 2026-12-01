<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BuyerProfile extends Model
{
    protected $fillable = ['preferred_country_code', 'preferred_region', 'budget_currency_code', 'minimum_budget', 'maximum_budget', 'preferences'];

    protected function casts(): array
    {
        return ['minimum_budget' => 'decimal:2', 'maximum_budget' => 'decimal:2', 'preferences' => 'array'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
