<?php

namespace Tests\Feature;

use App\Models\BusinessListing;
use App\Models\BusinessListingImage;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DemoListingSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_ten_published_demo_listings_with_local_images_idempotently(): void
    {
        Storage::fake('public');

        $this->seed(DatabaseSeeder::class);

        $listings = BusinessListing::query()
            ->where('slug', 'like', 'demo-%')
            ->orderBy('slug')
            ->get();

        $this->assertCount(10, $listings);
        $this->assertSame(
            [BusinessListing::STATUS_PUBLISHED],
            $listings->pluck('status')->unique()->values()->all(),
        );
        $this->assertCount(2, User::query()->whereIn('email', [
            'demo.seller.one@dealexit.test',
            'demo.seller.two@dealexit.test',
        ])->get());

        $images = BusinessListingImage::query()
            ->whereIn('business_listing_id', $listings->pluck('id'))
            ->get();

        $this->assertCount(10, $images);
        foreach ($images as $image) {
            Storage::disk('public')->assertExists($image->path);
        }

        $this->get(route('businesses.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Businesses/Index')
                ->has('listings.data', 10));

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->has('listings', 6));

        $this->get(route('listing-images.show', $images->first()->id))
            ->assertOk()
            ->assertHeader('Content-Type', 'image/jpeg');

        $firstSlugs = $listings->pluck('slug')->all();
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(
            $firstSlugs,
            BusinessListing::query()->where('slug', 'like', 'demo-%')->orderBy('slug')->pluck('slug')->all(),
        );
        $this->assertSame(10, BusinessListing::query()->where('slug', 'like', 'demo-%')->count());
        $this->assertSame(10, BusinessListingImage::query()->whereIn(
            'business_listing_id',
            BusinessListing::query()->where('slug', 'like', 'demo-%')->pluck('id'),
        )->count());
    }
}
