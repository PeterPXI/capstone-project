<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_buyer')->default(true)->after('password');
            $table->boolean('is_seller')->default(false)->after('is_buyer');
            $table->boolean('is_admin')->default(false)->after('is_seller');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_buyer', 'is_seller', 'is_admin']);
        });
    }
};
