import { t, getLocale, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination, { type PaginationLink } from '@/Components/Pagination';
import type { PageProps } from '@/types';

type Revision = { actor: string; action: string; amount: number; currencyCode: string; message: string | null; createdAt: string };
type OfferRow = { id: number; slug: string; listingTitle: string; city: string; amount: number; currencyCode: string; terms: string | null; status: string; isBuyer: boolean; otherParty: string; updatedAt: string; conversationId: number | null; dealId: number | null; revisions: Revision[] };
const labels: Record<string, string> = { pending: t("Waiting for seller"), countered: t("Your response needed"), accepted: t("Accepted"), rejected: t("Declined"), withdrawn: t("Withdrawn"), expired: t("Expired") };
function money(amount: number, currencyCode: string) { try { return formatCurrency(amount, currencyCode); } catch { return `${currencyCode} ${formatNumber(amount)}`; } }

export default function OffersIndex({ offers, links }: { offers: OfferRow[]; links: PaginationLink[] }) {
    const { errors } = usePage<PageProps>().props;
    const [counterAmounts, setCounterAmounts] = useState<Record<number, string>>({});
    const [messages, setMessages] = useState<Record<number, string>>({});
    const [activeOfferId, setActiveOfferId] = useState<number | null>(null);
    const [busyOfferId, setBusyOfferId] = useState<number | null>(null);

    const respond = (offer: OfferRow, action: 'accept' | 'reject' | 'counter') => {
        setActiveOfferId(offer.id);
        router.post(
            route('offers.respond', offer.id),
            {
                action,
                amount: action === 'counter' ? counterAmounts[offer.id] : undefined,
                message: messages[offer.id] || undefined,
            },
            {
                preserveScroll: true,
                onStart: () => setBusyOfferId(offer.id),
                onFinish: () => setBusyOfferId(null),
            },
        );
    };

    const withdraw = (offer: OfferRow) => {
        setActiveOfferId(offer.id);
        router.delete(route('offers.withdraw', offer.id), {
            preserveScroll: true,
            onStart: () => setBusyOfferId(offer.id),
            onFinish: () => setBusyOfferId(null),
        });
    };

    const offerErrorList = Object.values(errors ?? {});

    return (
        <AuthenticatedLayout>
            <Head title={t("Offers and negotiations")} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-6xl">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{t("Negotiations")}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">{t("Offers")}</h1><p className="mt-2 text-sm text-[#777286]">{t("Review offers, keep a clear history, and continue in your private conversation.")}</p>
                {offers.length ? <div className="mt-7 grid gap-5">{offers.map((offer) => {
                    const canRespond = offer.isBuyer ? offer.status === 'countered' : offer.status === 'pending';
                    const canWithdraw = offer.isBuyer && ['pending', 'countered'].includes(offer.status);
                    const isBusy = busyOfferId === offer.id;
                    return <article key={offer.id} className="rounded-2xl border border-[#eae7ef] bg-white p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold text-[#7148bf]">{offer.isBuyer ? t("You offered") : t("Offer from {name}", { name: offer.otherParty })} · {offer.city}</p><Link href={route('businesses.show', offer.slug)} className="mt-1 block text-lg font-semibold text-[#272238] hover:text-[#6330d4]">{offer.listingTitle}</Link><p className="mt-2 text-2xl font-bold tracking-tight text-[#211b34]">{money(offer.amount, offer.currencyCode)}</p>{offer.terms && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777286]">{offer.terms}</p>}</div><span className="rounded-full bg-[#f2edfb] px-3 py-1.5 text-xs font-semibold text-[#6330d4]">{labels[offer.status] ?? offer.status}</span></div>
                        <details className="mt-5 rounded-xl bg-[#faf9fc] p-4"><summary className="cursor-pointer text-xs font-semibold text-[#514b60]">{t("Offer history ({count})", { count: formatNumber(offer.revisions.length) })}</summary><ol className="mt-3 space-y-3">{offer.revisions.map((revision, index) => <li key={`${formatDate(revision.createdAt)}-${index}`} className="border-s-2 border-[#d9c9f3] ps-3"><p className="text-xs font-semibold text-[#302b41]">{revision.actor} · {t(revision.action.replaceAll('_', ' '))} · {money(revision.amount, revision.currencyCode)}</p>{revision.message && <p className="mt-1 text-xs text-[#777286]">{revision.message}</p>}<time className="mt-1 block text-[10px] text-[#9993a4]">{formatDate(revision.createdAt)}</time></li>)}</ol></details>
                        <div className="mt-5 flex flex-wrap gap-2"><Link href={offer.conversationId ? route('conversations.show', offer.conversationId) : route('conversations.index')} className="rounded-full border border-[#ded9e8] px-4 py-2.5 text-xs font-semibold text-[#433d52] hover:border-[#cbb7ef] hover:text-[#6330d4]">{t("Open conversation")}</Link>{offer.dealId && <Link href={route('deals.show', offer.dealId)} className="rounded-full bg-[#211b34] px-4 py-2.5 text-xs font-semibold text-white">{t("Open deal")}</Link>}{canWithdraw && <button type="button" disabled={isBusy} onClick={() => withdraw(offer)} className="rounded-full border border-[#f2d7d7] px-4 py-2.5 text-xs font-semibold text-red-700 disabled:opacity-50">{t("Withdraw offer")}</button>}</div>
                        {canRespond && <div className="mt-5 grid gap-3 border-t border-[#efedf3] pt-5 sm:grid-cols-[1fr_auto] sm:items-end"><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#514b60]">{t("Counter amount ({currency})", { currency: offer.currencyCode })}<input type="number" min="0.01" step="0.01" value={counterAmounts[offer.id] ?? ''} onChange={(e) => setCounterAmounts((current) => ({ ...current, [offer.id]: e.target.value }))} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal focus:border-[#6330d4] focus:ring-[#6330d4]" /></label><label className="text-xs font-semibold text-[#514b60]">{t("Message")}<input value={messages[offer.id] ?? ''} onChange={(e) => setMessages((current) => ({ ...current, [offer.id]: e.target.value }))} maxLength={2000} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal focus:border-[#6330d4] focus:ring-[#6330d4]" /></label></div><div className="flex gap-2"><button type="button" disabled={isBusy} onClick={() => respond(offer, 'reject')} className="rounded-full border border-[#f2d7d7] px-4 py-2.5 text-xs font-semibold text-red-700 disabled:opacity-50">{t("Decline")}</button><button type="button" disabled={isBusy || !counterAmounts[offer.id]} onClick={() => respond(offer, 'counter')} className="rounded-full border border-[#ded9e8] px-4 py-2.5 text-xs font-semibold text-[#433d52] disabled:opacity-40">{t("Counter")}</button><button type="button" disabled={isBusy} onClick={() => respond(offer, 'accept')} className="rounded-full bg-[#6330d4] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{t("Accept")}</button></div>
                            {activeOfferId === offer.id && offerErrorList.length > 0 && (
                                <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c] sm:col-span-2">
                                    {offerErrorList.map((msg, idx) => <p key={idx}>{msg}</p>)}
                                </div>
                            )}
                        </div>}
                    </article>;
                })}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">{t("No offers yet")}</h2><p className="mt-2 text-sm text-[#777286]">{t("Offers you send or receive will be tracked here.")}</p><Link href={route('businesses.index')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">{t("Explore businesses")}</Link></div>}
                <Pagination links={links} />
            </div></main>
        </AuthenticatedLayout>
    );
}
