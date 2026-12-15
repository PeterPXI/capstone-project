<?php

namespace Database\Seeders;

use App\Models\BusinessCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BusinessCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Food & beverage', 'description' => 'Restaurants, cafes, bakeries, and food businesses.'],
            ['name' => 'Retail', 'description' => 'Shops, ecommerce brands, and retail businesses.'],
            ['name' => 'Professional services', 'description' => 'Agencies, consultancies, and specialist service firms.'],
            ['name' => 'Health & fitness', 'description' => 'Fitness studios, wellness, and health services.'],
            ['name' => 'Hospitality', 'description' => 'Hotels, short-stay properties, and tourism businesses.'],
            ['name' => 'Manufacturing', 'description' => 'Small manufacturing and production businesses.'],
            ['name' => 'Other', 'description' => 'Businesses that do not fit another category.'],
        ];

        foreach ($categories as $sortOrder => $category) {
            BusinessCategory::query()->updateOrCreate(
                ['slug' => Str::slug($category['name'])],
                [...$category, 'is_active' => true, 'sort_order' => $sortOrder],
            );
        }
    }
}
