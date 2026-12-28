<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\BusinessCategory;
use App\Models\BusinessListing;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'buyerProfile' => $request->user()->buyerProfile?->only(['preferred_country_code', 'preferred_region', 'budget_currency_code', 'minimum_budget', 'maximum_budget', 'preferences']),
            'sellerProfile' => $request->user()->sellerProfile?->only(['phone', 'company_name', 'website', 'verification_status']),
            'categories' => BusinessCategory::query()->where('is_active', true)->orderBy('sort_order')->get(['name', 'slug']),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    public function updateBuyerPreferences(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->is_buyer, 403);
        $data = $request->validate([
            'preferred_country_code' => ['nullable', 'string', 'size:2', 'alpha'],
            'preferred_region' => ['nullable', 'string', 'max:120'],
            'budget_currency_code' => ['nullable', 'string', 'regex:/^[A-Z]{3}$/'],
            'minimum_budget' => ['nullable', 'numeric', 'min:0'],
            'maximum_budget' => ['nullable', 'numeric', 'min:0', 'gte:minimum_budget'],
            'category_slugs' => ['nullable', 'array', 'max:10'],
            'category_slugs.*' => ['string', 'distinct', 'exists:business_categories,slug'],
        ]);
        $profile = $user->buyerProfile()->firstOrCreate([]);
        $profile->update([
            'preferred_country_code' => isset($data['preferred_country_code']) ? strtoupper($data['preferred_country_code']) : null,
            'preferred_region' => $data['preferred_region'] ?? null,
            'budget_currency_code' => isset($data['budget_currency_code']) ? strtoupper($data['budget_currency_code']) : null,
            'minimum_budget' => $data['minimum_budget'] ?? null,
            'maximum_budget' => $data['maximum_budget'] ?? null,
            'preferences' => ['category_slugs' => $data['category_slugs'] ?? []],
        ]);

        return Redirect::route('profile.edit')->with('success', __('Buyer preferences were saved.'));
    }

    public function updateSellerProfile(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->is_seller, 403);
        $data = $request->validate([
            'phone' => ['nullable', 'string', 'max:40'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);
        $profile = $user->sellerProfile()->firstOrCreate([]);
        $identityChanged = $profile->company_name !== ($data['company_name'] ?? null)
            || $profile->website !== ($data['website'] ?? null);
        $profile->fill($data);
        if ($identityChanged && $profile->verification_status === 'verified') {
            $profile->verification_status = 'unverified';
            $profile->verification_metadata = null;
        }
        $profile->save();

        return Redirect::route('profile.edit')->with('success', __('Seller profile details were saved.'));
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        $user->businessListings()->whereIn('status', [
            BusinessListing::STATUS_PUBLISHED,
            BusinessListing::STATUS_PENDING_REVIEW,
        ])->update(['status' => BusinessListing::STATUS_PAUSED, 'published_at' => null]);

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
