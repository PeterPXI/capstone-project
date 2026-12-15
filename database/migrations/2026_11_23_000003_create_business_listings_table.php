<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('business_categories')->nullOnDelete();
            $table->string('title', 160);
            $table->string('slug', 190)->unique();
            $table->text('description');
            $table->string('city', 120);
            $table->string('region', 120)->nullable();
            $table->char('country_code', 2);
            $table->boolean('is_remote')->default(false);
            $table->decimal('asking_price', 15, 2);
            $table->char('currency_code', 3);
            $table->decimal('monthly_revenue', 15, 2)->nullable();
            $table->decimal('monthly_expenses', 15, 2)->nullable();
            $table->decimal('monthly_net_profit', 15, 2)->nullable();
            $table->unsignedSmallInteger('business_age_years')->nullable();
            $table->text('reason_for_exit')->nullable();
            $table->text('assets_summary')->nullable();
            $table->string('status', 32)->default('draft')->index();
            $table->text('moderation_notes')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->unsignedInteger('view_count')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'published_at']);
            $table->index(['category_id', 'status']);
            $table->index(['country_code', 'city', 'status']);
            $table->index(['currency_code', 'asking_price']);
            $table->index(['currency_code', 'monthly_net_profit']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_listings');
    }
};
