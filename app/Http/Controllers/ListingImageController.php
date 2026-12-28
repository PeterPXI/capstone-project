<?php

namespace App\Http\Controllers;

use App\Models\BusinessListingImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ListingImageController extends Controller
{
    public function show(Request $request, BusinessListingImage $image): Response
    {
        $listing = $image->listing;
        abort_unless($listing !== null, 404);
        $isPublic = ! $listing->trashed()
            && $listing->status === 'published'
            && $listing->published_at !== null
            && $listing->published_at->lte(now());
        $isOwner = $request->user()?->id === $listing->seller_id;
        $isAdmin = (bool) $request->user()?->is_admin;

        abort_unless($isPublic || $isOwner || $isAdmin, 404);

        $disk = Storage::disk('public');
        abort_unless($disk->exists($image->path), 404);

        $cacheControl = $isPublic ? 'public, max-age=86400' : 'private, no-store';

        return $disk->response($image->path, null, [
            'Cache-Control' => $cacheControl,
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
