<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBusinessListingRequest;
use App\Models\BusinessCategory;
use App\Models\BusinessListing;
use App\Models\BusinessListingImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SellerListingController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->is_seller, 403);

        $listings = BusinessListing::query()
            ->where('seller_id', $request->user()->id)
            ->with(['category:id,name,slug', 'images:id,business_listing_id,path,alt_text'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Seller/Listings/Index', [
            'listings' => [
                'data' => $listings->getCollection()->map(fn (BusinessListing $listing) => [
                    ...LandingController::card($listing),
                    'status' => $listing->status,
                    'moderationNotes' => $listing->moderation_notes,
                    'updatedAt' => $listing->updated_at->toDateString(),
                ]),
                'links' => $listings->linkCollection(),
                'current_page' => $listings->currentPage(),
                'last_page' => $listings->lastPage(),
                'total' => $listings->total(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->is_seller, 403);

        return Inertia::render('Seller/Listings/Form', [
            'listing' => null,
            'categories' => BusinessCategory::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function store(StoreBusinessListingRequest $request): RedirectResponse
    {
        $data = $request->listingAttributes();
        $slug = Str::slug($data['title']).'-'.Str::lower(Str::random(7));
        $status = $request->validated('action') === 'submit'
            ? BusinessListing::STATUS_PENDING_REVIEW
            : BusinessListing::STATUS_DRAFT;

        $listing = $request->user()->businessListings()->create([
            ...$data,
            'slug' => $slug,
            'status' => $status,
            'submitted_at' => $status === BusinessListing::STATUS_PENDING_REVIEW ? now() : null,
        ]);

        $this->attachImages($request, $listing);

        return redirect()->route('seller.listings.index')->with('success', $status === BusinessListing::STATUS_PENDING_REVIEW
            ? __('Your business has been sent for review.')
            : __('Your draft has been saved.'));
    }

    public function edit(Request $request, BusinessListing $listing): Response
    {
        abort_unless($listing->seller_id === $request->user()->id, 404);
        $this->authorize('update', $listing);
        $listing->load('images:id,business_listing_id,path,alt_text');

        return Inertia::render('Seller/Listings/Form', [
            'listing' => [
                ...$listing->only([
                    'id', 'slug', 'title', 'category_id', 'description', 'city', 'region', 'country_code',
                    'is_remote', 'asking_price', 'currency_code', 'monthly_revenue', 'monthly_expenses',
                    'business_age_years', 'reason_for_exit', 'assets_summary', 'status', 'moderation_notes',
                ]),
                'images' => $listing->images->map(fn ($image) => [
                    'id' => $image->id,
                    'url' => route('listing-images.show', $image->id),
                    'alt' => $image->alt_text,
                ]),
            ],
            'categories' => BusinessCategory::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function update(StoreBusinessListingRequest $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($listing->seller_id === $request->user()->id, 404);
        $this->authorize('update', $listing);

        $existingImages = $listing->images()->count();
        if ($existingImages + count($request->file('images', [])) > 8) {
            return back()->withErrors(['images' => __('A listing can have up to 8 photos. Remove or reduce photos before adding more.')]);
        }

        $wasPublic = in_array($listing->status, [BusinessListing::STATUS_PUBLISHED, BusinessListing::STATUS_PAUSED], true);
        $requestedStatus = $request->validated('action') === 'submit'
            ? BusinessListing::STATUS_PENDING_REVIEW
            : BusinessListing::STATUS_DRAFT;

        $listing->fill($request->listingAttributes());
        $listing->status = $wasPublic ? BusinessListing::STATUS_PENDING_REVIEW : $requestedStatus;
        $listing->submitted_at = $listing->status === BusinessListing::STATUS_PENDING_REVIEW ? now() : null;
        $listing->published_at = null;
        $listing->moderation_notes = null;
        $listing->save();
        $this->attachImages($request, $listing);

        return redirect()->route('seller.listings.index')->with('success', $wasPublic || $requestedStatus === BusinessListing::STATUS_PENDING_REVIEW
            ? __('Your changes have been sent for review.')
            : __('Your draft has been updated.'));
    }

    public function destroyImage(Request $request, BusinessListing $listing, BusinessListingImage $image): RedirectResponse
    {
        abort_unless($listing->seller_id === $request->user()->id && $image->business_listing_id === $listing->id, 404);
        $this->authorize('update', $listing);

        $path = $image->path;
        $image->delete();
        Storage::disk('public')->delete($path);

        return back()->with('success', __('The photo was removed.'));
    }

    public function destroy(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($listing->seller_id === $request->user()->id, 404);
        $this->authorize('delete', $listing);
        $paths = $listing->images()->pluck('path')->all();
        $listing->images()->delete();
        $listing->delete();
        Storage::disk('public')->delete($paths);

        return back()->with('success', __('The listing was removed.'));
    }

    private function attachImages(StoreBusinessListingRequest $request, BusinessListing $listing): void
    {
        $sortOrder = (int) ($listing->images()->max('sort_order') ?? -1) + 1;
        foreach ($request->file('images', []) as $index => $file) {
            $path = $file->store('business-listings/'.$listing->id, 'public');
            $listing->images()->create([
                'path' => $path,
                'alt_text' => $listing->title,
                'sort_order' => $sortOrder + $index,
            ]);
        }
    }
}
