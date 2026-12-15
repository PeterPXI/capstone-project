<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'is_buyer',
        'is_seller',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_buyer' => 'boolean',
            'is_seller' => 'boolean',
            'is_admin' => 'boolean',
        ];
    }

    public function businessListings(): HasMany
    {
        return $this->hasMany(BusinessListing::class, 'seller_id');
    }

    public function buyerProfile(): HasOne
    {
        return $this->hasOne(BuyerProfile::class);
    }

    public function sellerProfile(): HasOne
    {
        return $this->hasOne(SellerProfile::class);
    }

    public function favoriteListings(): BelongsToMany
    {
        return $this->belongsToMany(BusinessListing::class, 'listing_favorites')->withTimestamps();
    }

    public function buyerOffers(): HasMany
    {
        return $this->hasMany(Offer::class, 'buyer_id');
    }

    public function sellerOffers(): HasMany
    {
        return $this->hasMany(Offer::class, 'seller_id');
    }

    public function buyerDeals(): HasMany
    {
        return $this->hasMany(Deal::class, 'buyer_id');
    }

    public function sellerDeals(): HasMany
    {
        return $this->hasMany(Deal::class, 'seller_id');
    }

    public function savedSearches(): HasMany
    {
        return $this->hasMany(SavedSearch::class);
    }
}
