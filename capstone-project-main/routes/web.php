<?php

use App\Http\Controllers\Admin\ListingReviewController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\CategoryManagementController;
use App\Http\Controllers\Admin\MarketplaceMonitoringController;
use App\Http\Controllers\Admin\ListingReportReviewController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\BusinessListingController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DealController;
use App\Http\Controllers\DealWorkspaceController;
use App\Http\Controllers\FavoriteListingController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\ListingImageController;
use App\Http\Controllers\ListingReportController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\SellerListingController;
use App\Http\Controllers\SavedSearchController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingController::class)->name('home');
Route::post('/language', LanguageController::class)->middleware('throttle:30,1')->name('language.update');
Route::get('/listing-images/{image}', [ListingImageController::class, 'show'])->name('listing-images.show');
Route::get('/businesses', [BusinessListingController::class, 'index'])->name('businesses.index');
Route::get('/businesses/{listing}', [BusinessListingController::class, 'show'])->name('businesses.show');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/recommendations', RecommendationController::class)->name('recommendations.index');
    Route::get('/offers', [OfferController::class, 'index'])->name('offers.index');
    Route::post('/businesses/{listing}/offers', [OfferController::class, 'store'])->middleware('throttle:10,1')->name('offers.store');
    Route::post('/offers/{offer}/respond', [OfferController::class, 'respond'])->middleware('throttle:20,1')->name('offers.respond');
    Route::delete('/offers/{offer}', [OfferController::class, 'withdraw'])->name('offers.withdraw');

    Route::get('/conversations', [ConversationController::class, 'index'])->name('conversations.index');
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show'])->name('conversations.show');
    Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'store'])->middleware('throttle:30,1')->name('conversations.messages.store');

    Route::get('/deals', [DealController::class, 'index'])->name('deals.index');
    Route::get('/deals/{deal}', [DealController::class, 'show'])->name('deals.show');
    Route::patch('/deals/{deal}/status', [DealController::class, 'updateStatus'])->name('deals.status');
    Route::get('/deals/{deal}/workspace', [DealWorkspaceController::class, 'show'])->name('deals.workspace');
    Route::post('/deals/{deal}/tasks', [DealWorkspaceController::class, 'storeTask'])->name('deals.tasks.store');
    Route::patch('/deals/{deal}/tasks/{task}', [DealWorkspaceController::class, 'updateTask'])->name('deals.tasks.update');
    Route::post('/deals/{deal}/documents', [DealWorkspaceController::class, 'uploadDocument'])->middleware('throttle:5,1')->name('deals.documents.store');
    Route::get('/deal-documents/{document}/download', [DealWorkspaceController::class, 'downloadDocument'])->name('deals.documents.download');
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'read'])->name('notifications.read');

    Route::get('/seller/listings', [SellerListingController::class, 'index'])->name('seller.listings.index');
    Route::get('/seller/listings/create', [SellerListingController::class, 'create'])->name('seller.listings.create');
    Route::post('/seller/listings', [SellerListingController::class, 'store'])->name('seller.listings.store');
    Route::get('/seller/listings/{listing}/edit', [SellerListingController::class, 'edit'])->name('seller.listings.edit');
    Route::patch('/seller/listings/{listing}', [SellerListingController::class, 'update'])->name('seller.listings.update');
    Route::delete('/seller/listings/{listing}/images/{image}', [SellerListingController::class, 'destroyImage'])->name('seller.listings.images.destroy');
    Route::delete('/seller/listings/{listing}', [SellerListingController::class, 'destroy'])->name('seller.listings.destroy');

    Route::post('/businesses/{listing}/favorite', [FavoriteListingController::class, 'store'])->name('businesses.favorite');
    Route::delete('/businesses/{listing}/favorite', [FavoriteListingController::class, 'destroy'])->name('businesses.unfavorite');
    Route::post('/businesses/{listing}/reports', [ListingReportController::class, 'store'])->middleware('throttle:5,1')->name('businesses.report');
    Route::post('/saved-searches', [SavedSearchController::class, 'store'])->middleware('throttle:10,1')->name('saved-searches.store');
    Route::delete('/saved-searches/{savedSearch}', [SavedSearchController::class, 'destroy'])->name('saved-searches.destroy');

    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/listings', [ListingReviewController::class, 'index'])->name('listings.index');
        Route::post('/listings/{listing}/approve', [ListingReviewController::class, 'approve'])->name('listings.approve');
        Route::post('/listings/{listing}/reject', [ListingReviewController::class, 'reject'])->name('listings.reject');
        Route::get('/', AdminDashboardController::class)->name('dashboard');
        Route::get('/reports', [ListingReportReviewController::class, 'index'])->name('reports.index');
        Route::patch('/reports/{report}', [ListingReportReviewController::class, 'resolve'])->name('reports.resolve');
        Route::get('/categories', [CategoryManagementController::class, 'index'])->name('categories.index');
        Route::post('/categories', [CategoryManagementController::class, 'store'])->name('categories.store');
        Route::patch('/categories/{category}/toggle', [CategoryManagementController::class, 'toggle'])->name('categories.toggle');
        Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
        Route::patch('/users/{user}/verification', [UserManagementController::class, 'verifySeller'])->name('users.verify');
        Route::get('/transactions', MarketplaceMonitoringController::class)->name('transactions.index');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::patch('/profile/buyer-preferences', [ProfileController::class, 'updateBuyerPreferences'])->name('profile.buyer-preferences.update');
    Route::patch('/profile/seller-details', [ProfileController::class, 'updateSellerProfile'])->name('profile.seller-profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
