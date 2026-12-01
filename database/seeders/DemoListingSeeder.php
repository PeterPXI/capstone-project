<?php

namespace Database\Seeders;

use App\Models\BusinessCategory;
use App\Models\BusinessListing;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DemoListingSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('Demo listings can only be seeded outside production.');
        }

        $sellers = [
            $this->seller('demo.seller.one@dealexit.test', 'Demo Seller One'),
            $this->seller('demo.seller.two@dealexit.test', 'Demo Seller Two'),
        ];

        $listings = [
            [
                'slug' => 'demo-cairo-neighborhood-cafe',
                'title' => 'Demo: Cairo Neighborhood Cafe',
                'category' => 'food-beverage',
                'seller' => 0,
                'city' => 'Cairo',
                'region' => 'Cairo Governorate',
                'price' => 92000,
                'revenue' => 18500,
                'expenses' => 11900,
                'profit' => 6600,
                'age' => 7,
                'image' => 'cairo-cafe.jpg',
                'alt' => 'Bright independent cafe with a welcoming counter and seating',
                'description' => 'DEMO DATA: A fictional neighborhood cafe in Cairo with a compact dine-in area, loyal local customers, and a simple takeaway menu. All business details and financial figures are illustrative.',
                'assets' => 'Espresso equipment, display counter, seating, and point-of-sale setup.',
                'exit' => 'The fictional owner is moving to a different region.',
            ],
            [
                'slug' => 'demo-alexandria-seafront-bistro',
                'title' => 'Demo: Alexandria Seafront Bistro',
                'category' => 'food-beverage',
                'seller' => 1,
                'city' => 'Alexandria',
                'region' => 'Alexandria Governorate',
                'price' => 135000,
                'revenue' => 27800,
                'expenses' => 19200,
                'profit' => 8600,
                'age' => 9,
                'image' => 'alexandria-bistro.jpg',
                'alt' => 'Warmly lit bistro dining room with tables and restaurant seating',
                'description' => 'DEMO DATA: A fictional casual bistro near the Alexandria waterfront, presented as a sample listing for marketplace testing. All business details and financial figures are illustrative.',
                'assets' => 'Kitchen equipment, dining furniture, refrigeration, and recipe documentation.',
                'exit' => 'The fictional owners are planning retirement.',
            ],
            [
                'slug' => 'demo-giza-artisan-bakery',
                'title' => 'Demo: Giza Artisan Bakery',
                'category' => 'food-beverage',
                'seller' => 0,
                'city' => 'Giza',
                'region' => 'Giza Governorate',
                'price' => 68000,
                'revenue' => 14200,
                'expenses' => 9800,
                'profit' => 4400,
                'age' => 5,
                'image' => 'giza-bakery.jpg',
                'alt' => 'Freshly baked artisan loaves displayed in a bakery',
                'description' => 'DEMO DATA: A fictional neighborhood bakery offering breads and pastries in Giza. This sample is intended to demonstrate listing details and is not a real business for sale.',
                'assets' => 'Deck oven, proofing cabinet, mixers, display cases, and customer counter.',
                'exit' => 'The fictional founder wants to focus on a new venture.',
            ],
            [
                'slug' => 'demo-cairo-curated-homewares',
                'title' => 'Demo: Cairo Curated Homewares Shop',
                'category' => 'retail',
                'seller' => 1,
                'city' => 'Cairo',
                'region' => 'Cairo Governorate',
                'price' => 74000,
                'revenue' => 16100,
                'expenses' => 11700,
                'profit' => 4400,
                'age' => 4,
                'image' => 'cairo-retail.jpg',
                'alt' => 'Modern independent retail shop with clothing and display racks',
                'description' => 'DEMO DATA: A fictional Cairo retail shop with a small storefront and an online catalog. All business details and financial figures are illustrative.',
                'assets' => 'Retail fixtures, shelving, point-of-sale system, and sample inventory.',
                'exit' => 'The fictional owner is consolidating several projects.',
            ],
            [
                'slug' => 'demo-luxor-specialty-gift-shop',
                'title' => 'Demo: Luxor Specialty Gift Shop',
                'category' => 'retail',
                'seller' => 0,
                'city' => 'Luxor',
                'region' => 'Luxor Governorate',
                'price' => 51000,
                'revenue' => 10900,
                'expenses' => 7600,
                'profit' => 3300,
                'age' => 6,
                'image' => 'luxor-specialty-shop.jpg',
                'alt' => 'A wristwatch displayed as an example specialty retail product',
                'description' => 'DEMO DATA: A fictional specialty gift retailer serving local residents and visitors in Luxor. The photo is illustrative and does not depict this fictional shop.',
                'assets' => 'Store fixtures, display cases, stock management tools, and supplier list.',
                'exit' => 'The fictional owner is relocating for family reasons.',
            ],
            [
                'slug' => 'demo-remote-digital-studio',
                'title' => 'Demo: Remote Digital Studio',
                'category' => 'professional-services',
                'seller' => 1,
                'city' => 'Cairo',
                'region' => 'Cairo Governorate',
                'price' => 118000,
                'revenue' => 24500,
                'expenses' => 14600,
                'profit' => 9900,
                'age' => 8,
                'image' => 'remote-agency.jpg',
                'alt' => 'Bright collaborative office with desks and chairs',
                'description' => 'DEMO DATA: A fictional small digital studio offering design and web services to regional clients. This sample business and its financial figures are not real.',
                'assets' => 'Workstations, project templates, and sample client-service workflows.',
                'exit' => 'The fictional founder is changing careers.',
            ],
            [
                'slug' => 'demo-maadi-fitness-studio',
                'title' => 'Demo: Maadi Fitness Studio',
                'category' => 'health-fitness',
                'seller' => 0,
                'city' => 'Cairo',
                'region' => 'Maadi',
                'price' => 87000,
                'revenue' => 17800,
                'expenses' => 12700,
                'profit' => 5100,
                'age' => 6,
                'image' => 'fitness-studio.jpg',
                'alt' => 'Well-equipped indoor fitness studio with cardio machines',
                'description' => 'DEMO DATA: A fictional neighborhood fitness studio in Maadi with small-group classes and membership options. All business information is illustrative.',
                'assets' => 'Exercise equipment, class schedules, member-management software, and furnishings.',
                'exit' => 'The fictional operator is pursuing another opportunity.',
            ],
            [
                'slug' => 'demo-red-sea-guesthouse',
                'title' => 'Demo: Red Sea Guesthouse',
                'category' => 'hospitality',
                'seller' => 1,
                'city' => 'Hurghada',
                'region' => 'Red Sea Governorate',
                'price' => 225000,
                'revenue' => 38200,
                'expenses' => 27900,
                'profit' => 10300,
                'age' => 10,
                'image' => 'red-sea-hotel.jpg',
                'alt' => 'Resort swimming pool and hotel grounds in a sunny setting',
                'description' => 'DEMO DATA: A fictional small guesthouse concept in Hurghada. The photograph is a generic hospitality image, not the property described here.',
                'assets' => 'Guest-room furnishings, booking workflow, and sample operating procedures.',
                'exit' => 'The fictional owner is simplifying their portfolio.',
            ],
            [
                'slug' => 'demo-tanta-light-manufacturing',
                'title' => 'Demo: Tanta Light Manufacturing Workshop',
                'category' => 'manufacturing',
                'seller' => 0,
                'city' => 'Tanta',
                'region' => 'Gharbia Governorate',
                'price' => 164000,
                'revenue' => 31600,
                'expenses' => 23700,
                'profit' => 7900,
                'age' => 12,
                'image' => 'industrial-workshop.jpg',
                'alt' => 'Clean industrial workshop with manufacturing equipment',
                'description' => 'DEMO DATA: A fictional light-manufacturing workshop in Tanta used to demonstrate industrial listing fields. All operational and financial details are invented.',
                'assets' => 'Workshop tools, work benches, safety equipment, and sample process documentation.',
                'exit' => 'The fictional partners are restructuring their investments.',
            ],
            [
                'slug' => 'demo-aswan-wellness-salon',
                'title' => 'Demo: Aswan Wellness Salon',
                'category' => 'health-fitness',
                'seller' => 1,
                'city' => 'Aswan',
                'region' => 'Aswan Governorate',
                'price' => 59000,
                'revenue' => 12100,
                'expenses' => 8400,
                'profit' => 3700,
                'age' => 3,
                'image' => 'beauty-salon.jpg',
                'alt' => 'Beauty salon interior with mirrors and styling stations',
                'description' => 'DEMO DATA: A fictional wellness and beauty salon in Aswan. This entry is sample content only; the photo and figures do not represent a real business.',
                'assets' => 'Styling stations, salon chairs, mirrors, and appointment-booking setup.',
                'exit' => 'The fictional owner is moving to another city.',
            ],
        ];

        foreach ($listings as $index => $attributes) {
            $category = BusinessCategory::query()
                ->where('slug', $attributes['category'])
                ->first();

            if ($category === null) {
                throw new RuntimeException("Demo listing category [{$attributes['category']}] is missing.");
            }

            $publishedAt = now()->subDays($index + 1);
            $listing = BusinessListing::withTrashed()->firstOrNew(['slug' => $attributes['slug']]);
            $listing->fill([
                'seller_id' => $sellers[$attributes['seller']]->id,
                'category_id' => $category->id,
                'title' => $attributes['title'],
                'description' => $attributes['description'],
                'city' => $attributes['city'],
                'region' => $attributes['region'],
                'country_code' => 'EG',
                'is_remote' => $attributes['category'] === 'professional-services',
                'asking_price' => $attributes['price'],
                'currency_code' => 'USD',
                'monthly_revenue' => $attributes['revenue'],
                'monthly_expenses' => $attributes['expenses'],
                'monthly_net_profit' => $attributes['profit'],
                'business_age_years' => $attributes['age'],
                'reason_for_exit' => $attributes['exit'],
                'assets_summary' => $attributes['assets'],
                'status' => BusinessListing::STATUS_PUBLISHED,
                'submitted_at' => $publishedAt,
                'reviewed_at' => $publishedAt,
                'published_at' => $publishedAt,
                'moderation_notes' => 'Fictional demo content for local development and testing.',
            ]);
            $listing->save();

            $sourcePath = public_path('images/demo/'.$attributes['image']);
            if (! is_file($sourcePath)) {
                throw new RuntimeException("Demo listing photo [{$attributes['image']}] is missing from public/images/demo.");
            }

            $contents = file_get_contents($sourcePath);
            if ($contents === false) {
                throw new RuntimeException("Demo listing photo [{$attributes['image']}] could not be read.");
            }

            $imagePath = 'demo-listings/'.$attributes['image'];
            if (! Storage::disk('public')->put($imagePath, $contents)) {
                throw new RuntimeException("Demo listing photo [{$attributes['image']}] could not be copied to public storage.");
            }

            $listing->images()->updateOrCreate(
                ['path' => $imagePath],
                [
                    'alt_text' => $attributes['alt'],
                    'sort_order' => 0,
                ],
            );
        }
    }

    private function seller(string $email, string $name): User
    {
        $seller = User::withTrashed()->firstOrNew(['email' => $email]);

        if (! $seller->exists) {
            $seller->password = Hash::make(Str::random(64));
            $seller->email_verified_at = now();
        }

        $seller->fill([
            'name' => $name,
            'is_buyer' => false,
            'is_seller' => true,
        ]);
        $seller->save();

        return $seller;
    }
}
