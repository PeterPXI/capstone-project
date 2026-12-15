<?php

namespace Tests\Feature\Marketplace;

use App\Models\BusinessListing;
use App\Models\Offer;
use App\Models\User;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Tests\TestCase;

class OfferWithdrawalTest extends TestCase
{
    use RefreshDatabase;

    public function test_buyer_can_withdraw_an_active_offer_and_the_action_is_recorded(): void
    {
        Notification::fake();

        $buyer = User::factory()->create(['is_buyer' => true]);
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $this->listingFor($seller);
        $offer = $listing->offers()->create([
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'amount' => 85000,
            'currency_code' => 'USD',
            'status' => Offer::STATUS_PENDING,
        ]);

        $this->actingAs($buyer)->delete(route('offers.withdraw', $offer));

        $this->assertDatabaseHas('offers', [
            'id' => $offer->id,
            'status' => Offer::STATUS_WITHDRAWN,
        ]);
        $this->assertDatabaseHas('offer_revisions', [
            'offer_id' => $offer->id,
            'actor_id' => $buyer->id,
            'action' => 'withdrawn',
        ]);
        Notification::assertSentTo($seller, MarketplaceActivityNotification::class);
    }

    public function test_another_buyer_cannot_withdraw_someone_elses_offer(): void
    {
        $buyer = User::factory()->create(['is_buyer' => true]);
        $otherBuyer = User::factory()->create(['is_buyer' => true]);
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $this->listingFor($seller);
        $offer = $listing->offers()->create([
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'amount' => 85000,
            'currency_code' => 'USD',
            'status' => Offer::STATUS_PENDING,
        ]);

        $this->actingAs($otherBuyer)
            ->delete(route('offers.withdraw', $offer))
            ->assertForbidden();

        $this->assertDatabaseHas('offers', [
            'id' => $offer->id,
            'status' => Offer::STATUS_PENDING,
        ]);
        $this->assertDatabaseCount('offer_revisions', 0);
    }

    private function listingFor(User $seller): BusinessListing
    {
        return $seller->businessListings()->create([
            'title' => 'Sample business',
            'slug' => Str::lower(Str::random(16)),
            'description' => 'A sample listing used by a marketplace feature test.',
            'city' => 'Cairo',
            'country_code' => 'EG',
            'asking_price' => 90000,
            'currency_code' => 'USD',
            'status' => BusinessListing::STATUS_PUBLISHED,
            'published_at' => now(),
        ]);
    }
}
