<?php

namespace Tests\Feature;

use App\Models\BusinessListing;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_signed_in_users_are_redirected_from_the_public_homepage(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/')
            ->assertRedirect(route('dashboard'));
    }

    public function test_dashboard_only_contains_the_current_accounts_offers_and_published_favorites(): void
    {
        $buyer = User::factory()->create();
        $otherBuyer = User::factory()->create();
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $seller->businessListings()->create([
            'title' => 'A Cairo business',
            'slug' => 'dashboard-business',
            'description' => 'An example business for testing the personal dashboard.',
            'city' => 'Cairo',
            'country_code' => 'EG',
            'asking_price' => 90000,
            'currency_code' => 'USD',
            'status' => BusinessListing::STATUS_PUBLISHED,
            'published_at' => now()->subMinute(),
        ]);
        $privateListing = $seller->businessListings()->create([
            'title' => 'Private business',
            'slug' => 'dashboard-private-business',
            'description' => 'A draft that must not appear in saved opportunities.',
            'city' => 'Cairo',
            'country_code' => 'EG',
            'asking_price' => 90000,
            'currency_code' => 'USD',
            'status' => BusinessListing::STATUS_DRAFT,
        ]);
        $buyer->favoriteListings()->attach([$listing->id, $privateListing->id]);
        foreach ([$buyer, $otherBuyer] as $actor) {
            $listing->offers()->create([
                'buyer_id' => $actor->id,
                'seller_id' => $seller->id,
                'amount' => 80000,
                'currency_code' => 'USD',
                'status' => 'countered',
            ]);
        }

        $this->actingAs($buyer)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->has('recentOffers', 1)
                ->where('recentOffers.0.title', $listing->title)
                ->where('recentOffers.0.needsResponse', true)
                ->has('savedListings', 1)
                ->where('savedListings.0.id', $listing->id)
                ->has('recentListings', 0));
    }
}
