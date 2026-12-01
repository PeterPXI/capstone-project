<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buyer_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('preferred_country_code', 2)->nullable();
            $table->string('preferred_region', 120)->nullable();
            $table->char('budget_currency_code', 3)->nullable();
            $table->decimal('minimum_budget', 15, 2)->nullable();
            $table->decimal('maximum_budget', 15, 2)->nullable();
            $table->json('preferences')->nullable();
            $table->timestamps();
        });

        Schema::create('seller_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('phone', 40)->nullable();
            $table->string('company_name', 180)->nullable();
            $table->string('website', 255)->nullable();
            $table->string('verification_status', 24)->default('unverified')->index();
            $table->json('verification_metadata')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seller_profiles');
        Schema::dropIfExists('buyer_profiles');
    }
};
