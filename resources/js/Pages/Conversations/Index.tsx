import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type ConversationRow = { id: number; listingSlug: string; listingTitle: string; city: string; otherParty: string; unreadCount: number; lastMessageAt: string | null };

export default function ConversationsIndex({ conversations }: { conversations: ConversationRow[] }) {
    return (
        <AuthenticatedLayout>
            <Head title="Messages" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-4xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Private inbox</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Messages</h1><p className="mt-2 text-sm text-[#777286]">Conversations stay attached to the business opportunity.</p>
                {conversations.length ? <div className="mt-7 divide-y divide-[#efedf3] rounded-2xl border border-[#eae7ef] bg-white">{conversations.map((conversation) => <Link key={conversation.id} href={route('conversations.show', conversation.id)} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-[#faf9fc]"><div><p className="font-semibold text-[#272238]">{conversation.listingTitle}</p><p className="mt-1 text-xs text-[#777286]">{conversation.otherParty} · {conversation.city}</p></div><div className="flex items-center gap-3">{conversation.unreadCount > 0 && <span className="rounded-full bg-[#6330d4] px-2.5 py-1 text-[10px] font-semibold text-white">{conversation.unreadCount} new</span>}<span className="text-xs text-[#918b9d]">{conversation.lastMessageAt ?? 'No messages'}</span></div></Link>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">Your inbox is empty</h2><p className="mt-2 text-sm text-[#777286]">A conversation starts when you make an offer on a business.</p><Link href={route('businesses.index')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">Explore businesses</Link></div>}</div></main>
        </AuthenticatedLayout>
    );
}
