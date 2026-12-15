import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type Revision = { actor: string; action: string; amount: number; currencyCode: string; message: string | null; createdAt: string };
type OfferRow = { id: number; slug: string; listingTitle: string; city: string; amount: number; currencyCode: string; terms: string | null; status: string; isBuyer: boolean; otherParty: string; updatedAt: string; conversationId: number | null; dealId: number | null; revisions: Revision[] };
const labels: Record<string, string> = { pending: 'Waiting for seller', countered: 'Your response needed', accepted: 'Accepted', rejected: 'Declined', withdrawn: 'Withdrawn', expired: 'Expired' };
function money(amount: number, currencyCode: string) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(amount); } catch { return `${currencyCode} ${amount.toLocaleString()}`; } }

export default function OffersIndex({ offers, links }: { offers: OfferRow[]; links: { url: string | null; label: string; active: boolean }[] }) {
    const [counterAmounts, setCounterAmounts] = useState<Record<number, string>>({});
    const [messages, setMessages] = useState<Record<number, string>>({});
    const respond = (offer: OfferRow, action: 'accept' | 'reject' | 'counter') => {
        router.post(route('offers.respond', offer.id), {
            action,
            amount: action === 'counter' ? counterAmounts[offer.id] : undefined,
            message: messages[offer.id] || undefined,
        }, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Offers and negotiations" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-6xl">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Negotiations</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Offers</h1><p className="mt-2 text-sm text-[#777286]">Review offers, keep a clear history, and continue in your private conversation.</p>
                {offers.length ? <div className="mt-7 grid gap-5">{offers.map((offer) => {
                    const canRespond = offer.isBuyer ? offer.status === 'countered' : offer.status === 'pending';
                    const canWithdraw = offer.isBuyer && ['pending', 'countered'].includes(offer.status);
                    return <article key={offer.id} className="rounded-2xl border border-[#eae7ef] bg-white p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold text-[#7148bf]">{offer.isBuyer ? 'You offered' : `Offer from ${offer.otherParty}`} · {offer.city}</p><Link href={route('businesses.show', offer.slug)} className="mt-1 block text-lg font-semibold text-[#272238] hover:text-[#6330d4]">{offer.listingTitle}</Link><p className="mt-2 text-2xl font-bold tracking-tight text-[#211b34]">{money(offer.amount, offer.currencyCode)}</p>{offer.terms && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777286]">{offer.terms}</p>}</div><span className="rounded-full bg-[#f2edfb] px-3 py-1.5 text-xs font-semibold text-[#6330d4]">{labels[offer.status] ?? offer.status}</span></div>
                        <details className="mt-5 rounded-xl bg-[#faf9fc] p-4"><summary className="cursor-pointer text-xs font-semibold text-[#514b60]">Offer history ({offer.revisions.length})</summary><ol className="mt-3 space-y-3">{offer.revisions.map((revision, index) => <li key={`${revision.createdAt}-${index}`} className="border-l-2 border-[#d9c9f3] pl-3"><p className="text-xs font-semibold text-[#302b41]">{revision.actor} · {revision.action.replaceAll('_', ' ')} · {money(revision.amount, revision.currencyCode)}</p>{revision.message && <p className="mt-1 text-xs text-[#777286]">{revision.message}</p>}<time className="mt-1 block text-[10px] text-[#9993a4]">{revision.createdAt}</time></li>)}</ol></details>
                        <div className="mt-5 flex flex-wrap gap-2"><Link href={offer.conversationId ? route('conversations.show', offer.conversationId) : route('conversations.index')} className="rounded-full border border-[#ded9e8] px-4 py-2.5 text-xs font-semibold text-[#433d52]">Open conversation</Link>{offer.dealId && <Link href={route('deals.show', offer.dealId)} className="rounded-full bg-[#211b34] px-4 py-2.5 text-xs font-semibold text-white">Open deal</Link>}{canWithdraw && <button type="button" onClick={() => router.delete(route('offers.withdraw', offer.id), { preserveScroll: true })} className="rounded-full border border-[#f2d7d7] px-4 py-2.5 text-xs font-semibold text-red-700">Withdraw offer</button>}</div>
                        {canRespond && <div className="mt-5 grid gap-3 border-t border-[#efedf3] pt-5 sm:grid-cols-[1fr_auto] sm:items-end"><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#514b60]">Counter amount ({offer.currencyCode})<input type="number" min="0.01" step="0.01" value={counterAmounts[offer.id] ?? ''} onChange={(e) => setCounterAmounts((current) => ({ ...current, [offer.id]: e.target.value }))} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" /></label><label className="text-xs font-semibold text-[#514b60]">Message<input value={messages[offer.id] ?? ''} onChange={(e) => setMessages((current) => ({ ...current, [offer.id]: e.target.value }))} maxLength={2000} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" /></label></div><div className="flex gap-2"><button type="button" onClick={() => respond(offer, 'reject')} className="rounded-full border border-[#f2d7d7] px-4 py-2.5 text-xs font-semibold text-red-700">Decline</button><button type="button" disabled={!counterAmounts[offer.id]} onClick={() => respond(offer, 'counter')} className="rounded-full border border-[#ded9e8] px-4 py-2.5 text-xs font-semibold text-[#433d52] disabled:opacity-40">Counter</button><button type="button" onClick={() => respond(offer, 'accept')} className="rounded-full bg-[#6330d4] px-4 py-2.5 text-xs font-semibold text-white">Accept</button></div></div>}
                    </article>;
                })}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">No offers yet</h2><p className="mt-2 text-sm text-[#777286]">Offers you send or receive will be tracked here.</p><Link href={route('businesses.index')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">Explore businesses</Link></div>}
                {links.length > 3 && <nav className="mt-7 flex justify-center gap-2">{links.map((link, index) => <button key={`${index}-${link.label}`} disabled={!link.url} onClick={() => link.url && router.visit(link.url)} className={`rounded-lg border px-3 py-2 text-xs ${link.active ? 'border-[#6330d4] bg-[#6330d4] text-white' : 'border-[#e5e1eb] bg-white text-[#5e586b]'}`} dangerouslySetInnerHTML={{ __html: link.label }} />)}</nav>}
            </div></main>
        </AuthenticatedLayout>
    );
}
