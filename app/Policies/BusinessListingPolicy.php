<?php

namespace App\Policies;

use App\Models\BusinessListing;
use App\Models\User;

class BusinessListingPolicy
{
    public function create(User $user): bool
    {
        return $user->is_seller;
    }

    public function view(User $user, BusinessListing $listing): bool
    {
        return $user->is_admin
            || $listing->seller_id === $user->id
            || ($user->is_buyer
                && $listing->status === BusinessListing::STATUS_PUBLISHED
                && $listing->published_at !== null
                && $listing->published_at->lte(now()));
    }

    public function update(User $user, BusinessListing $listing): bool
    {
        if ($user->is_admin) {
            return true;
        }

        return $listing->seller_id === $user->id
            && $user->is_seller
            && in_array($listing->status, [
                BusinessListing::STATUS_DRAFT,
                BusinessListing::STATUS_REJECTED,
                BusinessListing::STATUS_PUBLISHED,
                BusinessListing::STATUS_PAUSED,
            ], true);
    }

    public function delete(User $user, BusinessListing $listing): bool
    {
        return $user->is_admin || ($listing->seller_id === $user->id && ! in_array($listing->status, [BusinessListing::STATUS_SOLD, BusinessListing::STATUS_UNDER_OFFER], true));
    }

    public function moderate(User $user): bool
    {
        return $user->is_admin;
    }
}
