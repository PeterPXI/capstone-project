import { t, formatNumber, formatCurrency } from '@/lib/i18n';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import type { PageProps } from '@/types';

type DetailListing = {
    id: number; slug: string; name: string; category: string; city: string; region: string;
    price: number; currencyCode: string; revenue: number | null; profit: number | null; age: string;
    image: string | null; imageAlt: string; description: string; countryCode: string; isRemote: boolean;
    monthlyExpenses: number | null; reasonForExit: string | null; assetsSummary: string | null;
    images: { url: string; alt: string }[]; owner: string | null; status: string;
};

function money(value: number | null, currencyCode: string) {
    return formatCurrency(value, currencyCode, { maximumFractionDigits: 0 });
}

export default function BusinessShow({ auth, listing, isOwner, isSaved }: PageProps<{ listing: DetailListing; isOwner: boolean; isSaved: boolean }>) {
    const offerForm = useForm({ amount: '', terms: '' });
    const reportForm = useForm({ reason_code: 'misleading', details: '' });
    const [reportOpen, setReportOpen] = useState(false);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const activeImage = listing.images[activeImageIndex] ?? listing.images[0] ?? null;
    const statusLabels: Record<string, string> = {
        draft: t("Draft preview"),
        pending_review: t("Pending admin review"),
        rejected: t("Changes requested"),
        paused: t("Paused"),
        under_offer: t("Under offer"),
        sold: t("Sold"),
    };
    const submitReport = (event: FormEvent) => {
        event.preventDefault();
        reportForm.post(route('businesses.report', listing.slug), { preserveScroll: true, onSuccess: () => { setReportOpen(false); reportForm.reset(); } });
    };
    const saveListing = () => {
        if (!auth.user) { router.get(route('login')); return; }
        const url = route(isSaved ? 'businesses.unfavorite' : 'businesses.favorite', listing.slug);
        if (isSaved) router.delete(url, { preserveScroll: true }); else router.post(url, {}, { preserveScroll: true });
    };

    return (
        <MarketplaceLayout>
            <Head title={listing.name} />
            <main className="min-h-screen bg-[#fcfbfe]">
                <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
                    <Link href={route('businesses.index')} className="text-sm font-semibold text-[#6330d4]">{t("← All businesses")}</Link>
                    {listing.status !== 'published' && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d7c9ef] bg-[#f2edfb] px-4 py-3 text-xs font-medium text-[#4c20aa]">
                            <span>{t("Status:")} <strong className="font-semibold">{statusLabels[listing.status] ?? listing.status}</strong> {t("— This listing is not currently public in search results.")}</span>
                            {isOwner && (
                                <Link href={route('seller.listings.edit', listing.slug)} className="font-semibold text-[#6330d4] underline underline-offset-4">
                                    {t("Edit listing")}
                                </Link>
                            )}
                        </div>
                    )}
                    <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
                        <section>
                            <div className="overflow-hidden rounded-3xl border border-[#eae7ef] bg-[#f0eaff]">
                                {activeImage ? (
                                    <div>
                                        <div className="relative">
                                            <img src={activeImage.url} alt={activeImage.alt} className="h-[300px] w-full object-cover sm:h-[440px]" />
                                            {listing.images.length > 1 && (
                                                <span className="absolute bottom-3 end-3 rounded-full bg-[#211b34]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                                                    {formatNumber(activeImageIndex + 1)} / {formatNumber(listing.images.length)}
                                                </span>
                                            )}
                                        </div>
                                        {listing.images.length > 1 && (
                                            <div className="flex gap-2 overflow-x-auto border-t border-[#eae7ef] bg-white p-3">
                                                {listing.images.map((image, index) => (
                                                    <button
                                                        key={image.url}
                                                        type="button"
                                                        onClick={() => setActiveImageIndex(index)}
                                                        aria-label={t('View photo {number}', { number: formatNumber(index + 1) })}
                                                        aria-current={index === activeImageIndex ? 'true' : undefined}
                                                        className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                                                            index === activeImageIndex ? 'border-[#6330d4]' : 'border-transparent opacity-70 hover:opacity-100'
                                                        }`}
                                                    >
                                                        <img src={image.url} alt={image.alt} className="h-full w-full object-cover" />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex h-[340px] items-center justify-center text-sm text-[#6a4c9d]">{t("Photos will appear as the owner adds them.")}</div>
                                )}
                            </div>
                            <div className="mt-7">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{t(listing.category)} · {listing.city}{listing.region ? `, ${listing.region}` : ''}</p>
                                    {listing.isRemote && (
                                        <span className="rounded-full bg-[#f2edfb] px-2.5 py-0.5 text-[10px] font-semibold text-[#6330d4]">{t("Remote-friendly")}</span>
                                    )}
                                </div>
                                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34] sm:text-4xl">{listing.name}</h1>
                                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.description}</p>
                            </div>
                            {listing.assetsSummary && <div className="mt-7"><h2 className="text-lg font-semibold text-[#272238]">{t("Assets and equipment")}</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.assetsSummary}</p></div>}
                            {listing.reasonForExit && <div className="mt-7"><h2 className="text-lg font-semibold text-[#272238]">{t("Reason for exit")}</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.reasonForExit}</p></div>}
                        </section>
                        <aside className="h-fit rounded-2xl border border-[#eae7ef] bg-white p-6 shadow-sm lg:sticky lg:top-6">
                            <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#888395]">{t("Asking price")}</p><p className="mt-1 text-3xl font-bold tracking-tight text-[#211b34]">{money(listing.price, listing.currencyCode)}</p></div><button type="button" onClick={saveListing} aria-label={isSaved ? t("Remove from saved listings") : t("Save listing")} className={`flex h-10 w-10 items-center justify-center rounded-full border ${isSaved ? 'border-[#d7c9ef] bg-[#f2edfb] text-[#6330d4]' : 'border-[#e9e6ee] text-[#756f81]'}`}><svg className="h-5 w-5" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true"><path d="M20.8 8.8c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>
                            <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#efedf3] py-5 text-sm"><div><p className="text-xs text-[#888395]">{t("Monthly revenue")}</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.revenue, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">{t("Monthly expenses")}</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.monthlyExpenses, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">{t("Monthly net profit")}</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.profit, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">{t("Operating history")}</p><p className="mt-1 font-semibold text-[#302b41]">{/^(\d+) years operating$/.test(listing.age) ? t('{count} years operating', { count: formatNumber(Number(listing.age.split(' ')[0])) }) : t(listing.age)}</p></div></div>
                            <p className="mt-4 text-xs leading-5 text-[#817b8d]">{t("Financial figures are supplied by the business owner. Review documents and verify information independently.")}</p>
                            {isOwner ? <Link href={route('seller.listings.edit', listing.slug)} className="mt-5 flex h-11 items-center justify-center rounded-full bg-[#6330d4] text-sm font-semibold text-white">{t("Edit your listing")}</Link> : !auth.user ? <Link href={route('login')} className="mt-5 flex h-11 items-center justify-center rounded-full bg-[#6330d4] text-sm font-semibold text-white">{t("Log in to make an offer")}</Link> : auth.user.is_buyer ? <form onSubmit={(event) => { event.preventDefault(); offerForm.post(route('offers.store', listing.slug)); }} className="mt-5 border-t border-[#efedf3] pt-5"><h2 className="text-sm font-semibold text-[#302b41]">{t("Make an offer")}</h2><label className="mt-3 block text-xs font-semibold text-[#514b60]">{t('Your offer ({currency})', { currency: listing.currencyCode })}<input type="number" min="0.01" step="0.01" value={offerForm.data.amount} onChange={(event) => offerForm.setData('amount', event.target.value)} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" required />{offerForm.errors.amount && <span className="mt-1 block text-xs text-red-600">{t(offerForm.errors.amount)}</span>}</label><label className="mt-3 block text-xs font-semibold text-[#514b60]">{t("Message to the seller")}<textarea value={offerForm.data.terms} onChange={(event) => offerForm.setData('terms', event.target.value)} maxLength={3000} rows={3} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" placeholder={t("Add context or proposed terms")} />{offerForm.errors.terms && <span className="mt-1 block text-xs text-red-600">{t(offerForm.errors.terms)}</span>}</label><button type="submit" disabled={offerForm.processing} className="mt-4 h-11 w-full rounded-full bg-[#6330d4] text-sm font-semibold text-white disabled:opacity-50">{offerForm.processing ? t("Sending…") : t("Send offer")}</button><p className="mt-3 text-[10px] leading-4 text-[#938da0]">{t("Offers start a conversation and are subject to further review and agreement.")}</p></form> : <p className="mt-5 text-xs leading-5 text-[#777286]">{t("A buyer account is needed to submit an offer.")}</p>}
                        </aside>
                    </div>
                    {auth.user && !isOwner && <section className="mt-8 border-t border-[#ece9f1] pt-5">
                        {!reportOpen ? <button type="button" onClick={() => setReportOpen(true)} className="text-xs font-semibold text-[#777286] underline decoration-[#c9c3d2] underline-offset-4">{t("Report an issue with this listing")}</button> : <form onSubmit={submitReport} className="max-w-2xl rounded-2xl border border-[#eae7ef] bg-white p-5">
                            <h2 className="text-sm font-semibold text-[#272238]">{t("Report this listing")}</h2><p className="mt-1 text-xs leading-5 text-[#777286]">{t("Reports are private and reviewed by the DealExit team.")}</p>
                            <label className="mt-4 block text-xs font-semibold text-[#514b60]">{t("Reason")}<select value={reportForm.data.reason_code} onChange={(event) => reportForm.setData('reason_code', event.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] text-sm"><option value="misleading">{t("Misleading information")}</option><option value="duplicate">{t("Duplicate listing")}</option><option value="prohibited">{t("Prohibited content")}</option><option value="contact_request">{t("Requests to contact outside DealExit")}</option><option value="other">{t("Other")}</option></select></label>
                            <label className="mt-3 block text-xs font-semibold text-[#514b60]">{t("Details")}<textarea value={reportForm.data.details} onChange={(event) => reportForm.setData('details', event.target.value)} maxLength={2000} rows={3} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] text-sm" /></label>
                            {reportForm.errors.reason_code && <p className="mt-2 text-xs text-red-600">{t(reportForm.errors.reason_code)}</p>}{reportForm.errors.details && <p className="mt-2 text-xs text-red-600">{t(reportForm.errors.details)}</p>}
                            <div className="mt-4 flex gap-2"><button disabled={reportForm.processing} className="rounded-full bg-[#6330d4] px-4 py-2 text-xs font-semibold text-white">{t("Send report")}</button><button type="button" onClick={() => setReportOpen(false)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">{t("Cancel")}</button></div>
                        </form>}
                    </section>}
                </div>
            </main>
        </MarketplaceLayout>
    );
}
