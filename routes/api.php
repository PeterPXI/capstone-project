<?php

use App\Http\Controllers\Api\V1\BusinessListingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/businesses', [BusinessListingController::class, 'index'])->middleware('throttle:60,1')->name('api.v1.businesses.index');
    Route::get('/businesses/{listing}', [BusinessListingController::class, 'show'])->middleware('throttle:60,1')->name('api.v1.businesses.show');
});
