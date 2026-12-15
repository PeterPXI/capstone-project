<?php

namespace Tests\Feature\Marketplace;

use App\Models\AuditLog;
use App\Models\BusinessListing;
use App\Models\User;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Tests\TestCase;

class ListingReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_approving_a_listing_is_a_single_audited_transition(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['is_admin' => true]);
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $seller->businessListings()->create([
            'title' => 'Sample business',
            'slug' => Str::lower(Str::random(16)),
            'description' => 'A sample listing used by a marketplace feature test.',
            'city' => 'Cairo',
            'country_code' => 'EG',
            'asking_price' => 90000,
            'currency_code' => 'USD',
            'status' => BusinessListing::STATUS_PENDING_REVIEW,
            'submitted_at' => now(),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.listings.approve', $listing))
            ->assertRedirect();

        $this->assertDatabaseHas('business_listings', [
            'id' => $listing->id,
            'status' => BusinessListing::STATUS_PUBLISHED,
        ]);
        $this->assertSame(1, AuditLog::query()->where('subject_id', $listing->id)->count());
        Notification::assertSentTo($seller, MarketplaceActivityNotification::class);

        $this->actingAs($admin)
            ->post(route('admin.listings.approve', $listing))
            ->assertStatus(409);

        $this->assertSame(1, AuditLog::query()->where('subject_id', $listing->id)->count());
        Notification::assertCount(1);
    }
}
