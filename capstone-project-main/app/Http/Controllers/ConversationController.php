<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ConversationController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $conversations = Conversation::query()
            ->where(fn ($query) => $query->where('buyer_id', $userId)->orWhere('seller_id', $userId))
            ->with(['listing:id,slug,title,city', 'buyer:id,name', 'seller:id,name'])
            ->withCount(['messages as unread_count' => fn ($query) => $query->whereNull('read_at')->where('sender_id', '!=', $userId)])
            ->orderByDesc('last_message_at')
            ->paginate(20);

        return Inertia::render('Conversations/Index', [
            'conversations' => $conversations->getCollection()->map(fn (Conversation $conversation) => [
                'id' => $conversation->id,
                'listingSlug' => $conversation->listing->slug,
                'listingTitle' => $conversation->listing->title,
                'city' => $conversation->listing->city,
                'otherParty' => $conversation->buyer_id === $userId ? $conversation->seller->name : $conversation->buyer->name,
                'unreadCount' => $conversation->unread_count,
                'lastMessageAt' => $conversation->last_message_at?->toDateTimeString(),
            ]),
            'links' => $conversations->linkCollection(),
        ]);
    }

    public function show(Request $request, Conversation $conversation): Response
    {
        $user = $request->user();
        abort_unless(in_array($user->id, [$conversation->buyer_id, $conversation->seller_id], true), 404);

        $conversation->messages()->where('sender_id', '!=', $user->id)->whereNull('read_at')->update(['read_at' => now()]);
        $conversation->load([
            'listing:id,slug,title,city',
            'buyer:id,name',
            'seller:id,name',
            'messages.sender:id,name',
        ]);

        return Inertia::render('Conversations/Show', [
            'conversation' => [
                'id' => $conversation->id,
                'listingSlug' => $conversation->listing->slug,
                'listingTitle' => $conversation->listing->title,
                'city' => $conversation->listing->city,
                'otherParty' => $conversation->buyer_id === $user->id ? $conversation->seller->name : $conversation->buyer->name,
                'messages' => $conversation->messages->map(fn ($message) => [
                    'id' => $message->id,
                    'senderId' => $message->sender_id,
                    'senderName' => $message->sender->name,
                    'body' => $message->body,
                    'createdAt' => $message->created_at->toDateTimeString(),
                    'isMine' => $message->sender_id === $user->id,
                ]),
            ],
        ]);
    }

    public function store(Request $request, Conversation $conversation): RedirectResponse
    {
        $user = $request->user();
        abort_unless(in_array($user->id, [$conversation->buyer_id, $conversation->seller_id], true), 404);
        $data = $request->validate(['body' => ['required', 'string', 'min:1', 'max:5000']]);

        $recipient = $conversation->buyer_id === $user->id ? $conversation->seller : $conversation->buyer;
        if ($recipient->trashed()) {
            throw ValidationException::withMessages([
                'body' => __('You cannot send messages because the other account is no longer active.'),
            ]);
        }

        $conversation->messages()->create(['sender_id' => $user->id, 'body' => $data['body']]);
        $conversation->update(['last_message_at' => now()]);

        $recipient->notify(new MarketplaceActivityNotification(
            'message_received',
            'New message',
            ':name sent you a message about :listing.',
            route('conversations.show', $conversation),
            ['name' => $user->name, 'listing' => $conversation->listing->title],
        ));

        return back();
    }
}
