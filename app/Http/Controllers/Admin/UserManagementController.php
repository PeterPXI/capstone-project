<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->is_admin, 403);
        $users = User::query()->with('sellerProfile')->withCount('businessListings')->latest()->paginate(25);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users->getCollection()->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'isBuyer' => $user->is_buyer,
                'isSeller' => $user->is_seller,
                'isAdmin' => $user->is_admin,
                'listingsCount' => $user->business_listings_count,
                'verificationStatus' => $user->sellerProfile?->verification_status,
                'verificationNotes' => $user->sellerProfile?->verification_metadata['admin_notes'] ?? null,
                'createdAt' => $user->created_at->toDateString(),
            ]),
            'links' => $users->linkCollection(),
        ]);
    }

    public function verifySeller(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()->is_admin, 403);
        abort_unless($user->is_seller, 409);
        $data = $request->validate([
            'status' => ['required', 'in:unverified,verified,rejected'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $profile = SellerProfile::query()->firstOrCreate(['user_id' => $user->id]);
        $metadata = $profile->verification_metadata ?? [];
        $profile->update([
            'verification_status' => $data['status'],
            'verification_metadata' => [...$metadata, 'admin_notes' => $data['notes'] ?? null, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()->toIso8601String()],
        ]);
        AuditLog::query()->create([
            'actor_id' => $request->user()->id,
            'action' => 'seller_verification_'.$data['status'],
            'subject_type' => User::class,
            'subject_id' => $user->id,
            'metadata' => ['status' => $data['status']],
            'created_at' => now(),
        ]);

        return back()->with('success', 'Seller verification status was updated.');
    }
}
