<?php

namespace App\Http\Controllers;

use App\Models\BusinessListing;
use App\Models\Conversation;
use App\Models\Deal;
use App\Models\Offer;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OfferController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $offers = Offer::query()
            ->where(fn ($query) => $query->where('buyer_id', $user->id)->orWhere('seller_id', $user->id))
            ->with(['listing:id,slug,title,city,currency_code', 'buyer:id,name', 'seller:id,name', 'revisions.actor:id,name', 'deal:id,offer_id,status'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $listingIds = $offers->getCollection()->pluck('business_listing_id')->unique()->values();
        $conversationIds = $listingIds->isNotEmpty()
            ? Conversation::query()
                ->whereIn('business_listing_id', $listingIds)
                ->where(fn ($query) => $query->where('buyer_id', $user->id)->orWhere('seller_id', $user->id))
                ->get(['id', 'business_listing_id', 'buyer_id', 'seller_id'])
                ->keyBy(fn (Conversation $conversation) => "{$conversation->business_listing_id}:{$conversation->buyer_id}:{$conversation->seller_id}")
            : collect();

        return Inertia::render('Offers/Index', [
            'offers' => $offers->getCollection()->map(function (Offer $offer) use ($user, $conversationIds) {
                $conversationKey = "{$offer->business_listing_id}:{$offer->buyer_id}:{$offer->seller_id}";

                return [
                    'id' => $offer->id,
                    'slug' => $offer->listing->slug,
                    'listingTitle' => $offer->listing->title,
                    'city' => $offer->listing->city,
                    'amount' => (float) $offer->amount,
                    'currencyCode' => $offer->currency_code,
                    'terms' => $offer->terms,
                    'status' => $offer->status,
                    'isBuyer' => $offer->buyer_id === $user->id,
                    'otherParty' => $offer->buyer_id === $user->id ? $offer->seller->name : $offer->buyer->name,
                    'updatedAt' => $offer->updated_at->toDateTimeString(),
                    'conversationId' => $conversationIds->get($conversationKey)?->id,
                    'dealId' => $offer->deal?->id,
                    'revisions' => $offer->revisions->map(fn ($revision) => [
                        'actor' => $revision->actor?->name ?? __('Former user'),
                        'action' => $revision->action,
                        'amount' => (float) $revision->amount,
                        'currencyCode' => $revision->currency_code,
                        'message' => $revision->message,
                        'createdAt' => $revision->created_at->toDateTimeString(),
                    ]),
                ];
            }),
            'links' => $offers->linkCollection(),
        ]);
    }

    public function store(Request $request, BusinessListing $listing): RedirectResponse
    {
        abort_unless($request->user()->is_buyer, 403);
        abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 404);
        abort_if($listing->seller_id === $request->user()->id, 403);

        $data = $request->validate([
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999'],
            'terms' => ['nullable', 'string', 'max:3000'],
        ]);

        $conversation = DB::transaction(function () use ($request, $listing, $data) {
            $lockedListing = BusinessListing::query()->lockForUpdate()->findOrFail($listing->id);
            abort_unless($lockedListing->status === BusinessListing::STATUS_PUBLISHED && $lockedListing->published_at?->lte(now()), 409);
            abort_if($lockedListing->seller->trashed(), 409);

            $hasActiveOffer = Offer::query()
                ->where('business_listing_id', $lockedListing->id)
                ->where('buyer_id', $request->user()->id)
                ->whereIn('status', [Offer::STATUS_PENDING, Offer::STATUS_COUNTERED])
                ->exists();

            if ($hasActiveOffer) {
                throw ValidationException::withMessages(['amount' => __('You already have an active offer on this business.')]);
            }

            $offer = Offer::query()->create([
                'business_listing_id' => $lockedListing->id,
                'buyer_id' => $request->user()->id,
                'seller_id' => $lockedListing->seller_id,
                'amount' => $data['amount'],
                'currency_code' => $lockedListing->currency_code,
                'terms' => $data['terms'] ?? null,
                'status' => Offer::STATUS_PENDING,
            ]);
            $offer->revisions()->create([
                'actor_id' => $request->user()->id,
                'action' => 'submitted',
                'amount' => $data['amount'],
                'currency_code' => $lockedListing->currency_code,
                'terms' => $data['terms'] ?? null,
                'message' => $data['terms'] ?? null,
            ]);

            $conversation = Conversation::query()->firstOrCreate([
                'business_listing_id' => $lockedListing->id,
                'buyer_id' => $request->user()->id,
                'seller_id' => $lockedListing->seller_id,
            ]);
            if (! empty($data['terms'])) {
                $conversation->messages()->create(['sender_id' => $request->user()->id, 'body' => $data['terms']]);
                $conversation->update(['last_message_at' => now()]);
            }

            return $conversation;
        });

        if (! $listing->seller->trashed()) {
            $listing->seller->notify(new MarketplaceActivityNotification(
                'offer_received',
                'New offer received',
                'A buyer sent an offer for :listing.',
                route('offers.index'),
                ['listing' => $listing->title],
            ));
        }

        return redirect()->route('conversations.show', $conversation)->with('success', __('Your offer has been sent to the seller.'));
    }

    public function respond(Request $request, Offer $offer): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:accept,reject,counter'],
            'amount' => ['required_if:action,counter', 'nullable', 'numeric', 'gt:0', 'max:9999999999999'],
            'message' => ['nullable', 'string', 'max:2000'],
        ]);

        $user = $request->user();
        $isSellerTurn = $offer->seller_id === $user->id && $offer->status === Offer::STATUS_PENDING;
        $isBuyerTurn = $offer->buyer_id === $user->id && $offer->status === Offer::STATUS_COUNTERED;
        abort_unless($isSellerTurn || $isBuyerTurn, 403);

        [$conversation, $deal] = DB::transaction(function () use ($data, $offer, $user) {
            $lockedOffer = Offer::query()->lockForUpdate()->findOrFail($offer->id);
            $sellerTurn = $lockedOffer->seller_id === $user->id && $lockedOffer->status === Offer::STATUS_PENDING;
            $buyerTurn = $lockedOffer->buyer_id === $user->id && $lockedOffer->status === Offer::STATUS_COUNTERED;
            abort_unless($sellerTurn || $buyerTurn, 409);

            $action = $data['action'];
            $amount = $action === 'counter' ? $data['amount'] : $lockedOffer->amount;
            $status = match ($action) {
                'accept' => Offer::STATUS_ACCEPTED,
                'reject' => Offer::STATUS_REJECTED,
                'counter' => $sellerTurn ? Offer::STATUS_COUNTERED : Offer::STATUS_PENDING,
            };
            $lockedOffer->update([
                'amount' => $amount,
                'terms' => $action === 'counter' && ! empty($data['message']) ? $data['message'] : $lockedOffer->terms,
                'status' => $status,
                'responded_at' => $action === 'counter' ? null : now(),
            ]);
            $lockedOffer->revisions()->create([
                'actor_id' => $user->id,
                'action' => $sellerTurn ? "seller_{$action}" : "buyer_{$action}",
                'amount' => $amount,
                'currency_code' => $lockedOffer->currency_code,
                'terms' => $lockedOffer->terms,
                'message' => $data['message'] ?? null,
            ]);

            $conversation = Conversation::query()->firstOrCreate([
                'business_listing_id' => $lockedOffer->business_listing_id,
                'buyer_id' => $lockedOffer->buyer_id,
                'seller_id' => $lockedOffer->seller_id,
            ]);
            $conversation->messages()->create([
                'sender_id' => $user->id,
                'body' => $data['message'] ?? __(match ($action) {
                    'accept' => 'Accepted the offer at :amount :currency.',
                    'reject' => 'Rejected the offer at :amount :currency.',
                    'counter' => 'Sent a counteroffer at :amount :currency.',
                }, ['amount' => number_format((float) $amount, 2), 'currency' => $lockedOffer->currency_code]),
            ]);
            $conversation->update(['last_message_at' => now()]);

            $deal = null;
            if ($action === 'accept') {
                $listing = BusinessListing::query()->lockForUpdate()->findOrFail($lockedOffer->business_listing_id);
                abort_unless($listing->status === BusinessListing::STATUS_PUBLISHED && $listing->published_at?->lte(now()), 409);
                $listing->update(['status' => BusinessListing::STATUS_UNDER_OFFER, 'published_at' => null]);
                $deal = Deal::query()->create([
                    'offer_id' => $lockedOffer->id,
                    'business_listing_id' => $listing->id,
                    'buyer_id' => $lockedOffer->buyer_id,
                    'seller_id' => $lockedOffer->seller_id,
                    'agreed_amount' => $amount,
                    'currency_code' => $lockedOffer->currency_code,
                    'status' => 'in_progress',
                ]);
                $deal->events()->create([
                    'actor_id' => $user->id,
                    'status' => 'in_progress',
                    'summary' => 'The offer was accepted and the deal was opened.',
                ]);
            }

            return [$conversation, $deal];
        });

        $recipient = $offer->buyer_id === $user->id ? $offer->seller : $offer->buyer;
        if (! $recipient->trashed()) {
            $recipient->notify(new MarketplaceActivityNotification(
                'offer_updated',
                $data['action'] === 'accept' ? 'Offer accepted' : 'Offer updated',
                match ($data['action']) {
                    'accept' => 'The offer for :listing was accepted.',
                    'reject' => 'The offer for :listing was rejected.',
                    'counter' => 'A counteroffer was sent for :listing.',
                },
                $deal ? route('deals.show', $deal) : route('offers.index'),
                ['listing' => $offer->listing->title],
            ));
        }

        return $deal
            ? redirect()->route('deals.show', $deal)->with('success', __('The offer was accepted and a deal has been opened.'))
            : redirect()->route('conversations.show', $conversation)->with('success', __('The offer response was sent.'));
    }

    public function withdraw(Request $request, Offer $offer): RedirectResponse
    {
        $user = $request->user();
        $seller = DB::transaction(function () use ($offer, $user) {
            $lockedOffer = Offer::query()->lockForUpdate()->findOrFail($offer->id);

            abort_unless($lockedOffer->buyer_id === $user->id, 403);
            abort_unless(in_array($lockedOffer->status, [Offer::STATUS_PENDING, Offer::STATUS_COUNTERED], true), 409);

            $lockedOffer->update(['status' => Offer::STATUS_WITHDRAWN, 'responded_at' => now()]);
            $lockedOffer->revisions()->create([
                'actor_id' => $user->id,
                'action' => 'withdrawn',
                'amount' => $lockedOffer->amount,
                'currency_code' => $lockedOffer->currency_code,
                'terms' => $lockedOffer->terms,
            ]);

            return $lockedOffer->seller;
        });

        if (! $seller->trashed()) {
            $seller->notify(new MarketplaceActivityNotification('offer_withdrawn', 'Offer withdrawn', 'A buyer withdrew their offer.', route('offers.index')));
        }

        return back()->with('success', __('Your offer has been withdrawn.'));
    }
}
