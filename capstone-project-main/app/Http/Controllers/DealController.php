<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use App\Models\Deal;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DealController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $deals = Deal::query()
            ->where(fn ($query) => $query->where('buyer_id', $userId)->orWhere('seller_id', $userId))
            ->with(['listing:id,slug,title,city', 'buyer:id,name', 'seller:id,name'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Deals/Index', [
            'deals' => $deals->getCollection()->map(fn (Deal $deal) => [
                'id' => $deal->id,
                'slug' => $deal->listing->slug,
                'title' => $deal->listing->title,
                'city' => $deal->listing->city,
                'amount' => (float) $deal->agreed_amount,
                'currencyCode' => $deal->currency_code,
                'status' => $deal->status,
                'otherParty' => $deal->buyer_id === $userId ? $deal->seller->name : $deal->buyer->name,
                'updatedAt' => $deal->updated_at->toDateTimeString(),
            ]),
            'links' => $deals->linkCollection(),
        ]);
    }

    public function show(Request $request, Deal $deal): Response
    {
        abort_unless(in_array($request->user()->id, [$deal->buyer_id, $deal->seller_id], true), 404);
        $deal->load(['listing:id,slug,title,city', 'buyer:id,name', 'seller:id,name', 'events.actor:id,name']);

        return Inertia::render('Deals/Show', [
            'deal' => [
                'id' => $deal->id,
                'slug' => $deal->listing->slug,
                'title' => $deal->listing->title,
                'city' => $deal->listing->city,
                'amount' => (float) $deal->agreed_amount,
                'currencyCode' => $deal->currency_code,
                'status' => $deal->status,
                'isBuyer' => $deal->buyer_id === $request->user()->id,
                'otherParty' => $deal->buyer_id === $request->user()->id ? $deal->seller->name : $deal->buyer->name,
                'events' => $deal->events->map(fn ($event) => [
                    'status' => $event->status,
                    'summary' => $event->localizedSummary(),
                    'actor' => $event->actor?->name ?? 'DealExit',
                    'occurredAt' => $event->occurred_at->toDateTimeString(),
                ]),
            ],
        ]);
    }

    public function updateStatus(Request $request, Deal $deal): RedirectResponse
    {
        $user = $request->user();
        abort_unless(in_array($user->id, [$deal->buyer_id, $deal->seller_id], true), 404);
        $data = $request->validate([
            'status' => ['required', 'in:due_diligence,agreement,closing,completed,cancelled'],
            'summary' => ['nullable', 'string', 'max:240'],
        ]);

        $recipient = $deal->buyer_id === $user->id ? $deal->seller : $deal->buyer;
        DB::transaction(function () use ($deal, $data, $user) {
            $lockedDeal = Deal::query()->lockForUpdate()->findOrFail($deal->id);
            $sequence = ['in_progress', 'due_diligence', 'agreement', 'closing', 'completed'];
            $currentIndex = array_search($lockedDeal->status, $sequence, true);
            $nextIndex = $currentIndex === false ? false : array_search($data['status'], $sequence, true);
            $isNext = $currentIndex !== false && $nextIndex === $currentIndex + 1;

            abort_unless($data['status'] === 'cancelled' ? ! in_array($lockedDeal->status, ['completed', 'cancelled'], true) : $isNext, 409);

            $summary = $data['summary'] ?? match ($data['status']) {
                'due_diligence' => 'Due diligence has started.',
                'agreement' => 'The parties are preparing the agreement.',
                'closing' => 'The deal has entered closing.',
                'completed' => 'The transaction was marked complete by a party.',
                'cancelled' => 'The deal was cancelled.',
            };
            $lockedDeal->update([
                'status' => $data['status'],
                'completed_at' => $data['status'] === 'completed' ? now() : null,
            ]);
            $lockedDeal->events()->create(['actor_id' => $user->id, 'status' => $data['status'], 'summary' => $summary]);

            if ($data['status'] === 'completed') {
                $lockedDeal->listing()->update(['status' => BusinessListing::STATUS_SOLD, 'published_at' => null]);
            } elseif ($data['status'] === 'cancelled') {
                $lockedDeal->listing()->update(['status' => BusinessListing::STATUS_PAUSED, 'published_at' => null]);
            }
        });

        if (! $recipient->trashed()) {
            $recipient->notify(new MarketplaceActivityNotification(
                'deal_updated',
                'Deal progress updated',
                'The deal for :listing moved to :status.',
                route('deals.show', $deal),
                ['listing' => $deal->listing->title, 'status' => $data['status']],
            ));
        }

        return back()->with('success', __('Deal progress was updated.'));
    }
}
