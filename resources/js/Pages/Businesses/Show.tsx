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
    if (value === null) return 'Not shared';
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(value); }
    catch { return `${currencyCode} ${Math.round(value).toLocaleString()}`; }
}

export default function BusinessShow({ auth, listing, isOwner, isSaved }: PageProps<{ listing: DetailListing; isOwner: boolean; isSaved: boolean }>) {
    const offerForm = useForm({ amount: '', terms: '' });
    const reportForm = useForm({ reason_code: 'misleading', details: '' });
    const [reportOpen, setReportOpen] = useState(false);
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
                    <Link href={route('businesses.index')} className="text-sm font-semibold text-[#6330d4]">← All businesses</Link>
                    <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
                        <section>
                            <div className="overflow-hidden rounded-3xl bg-[#f0eaff]">{listing.images.length ? <div className="grid gap-2 sm:grid-cols-2">{listing.images.slice(0, 4).map((image, index) => <img key={image.url} src={image.url} alt={image.alt} className={`h-64 w-full object-cover ${index === 0 ? 'sm:row-span-2 sm:h-full sm:min-h-[520px]' : 'hidden sm:block'}`} />)}</div> : <div className="flex h-[340px] items-center justify-center text-sm text-[#6a4c9d]">Photos will appear as the owner adds them.</div>}</div>
                            <div className="mt-7"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{listing.category} · {listing.city}{listing.region ? `, ${listing.region}` : ''}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34] sm:text-4xl">{listing.name}</h1><p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.description}</p></div>
                            {listing.assetsSummary && <div className="mt-7"><h2 className="text-lg font-semibold text-[#272238]">Assets and equipment</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.assetsSummary}</p></div>}
                            {listing.reasonForExit && <div className="mt-7"><h2 className="text-lg font-semibold text-[#272238]">Reason for exit</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#625d70]">{listing.reasonForExit}</p></div>}
                        </section>
                        <aside className="h-fit rounded-2xl border border-[#eae7ef] bg-white p-6 shadow-sm lg:sticky lg:top-6">
                            <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#888395]">Asking price</p><p className="mt-1 text-3xl font-bold tracking-tight text-[#211b34]">{money(listing.price, listing.currencyCode)}</p></div><button type="button" onClick={saveListing} aria-label={isSaved ? 'Remove from saved listings' : 'Save listing'} className={`flex h-10 w-10 items-center justify-center rounded-full border ${isSaved ? 'border-[#d7c9ef] bg-[#f2edfb] text-[#6330d4]' : 'border-[#e9e6ee] text-[#756f81]'}`}><svg className="h-5 w-5" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true"><path d="M20.8 8.8c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>
                            <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#efedf3] py-5 text-sm"><div><p className="text-xs text-[#888395]">Monthly revenue</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.revenue, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">Monthly expenses</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.monthlyExpenses, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">Monthly net profit</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.profit, listing.currencyCode)}</p></div><div><p className="text-xs text-[#888395]">Operating history</p><p className="mt-1 font-semibold text-[#302b41]">{listing.age}</p></div></div>
                            <p className="mt-4 text-xs leading-5 text-[#817b8d]">Financial figures are supplied by the business owner. Review documents and verify information independently.</p>
                            {isOwner ? <Link href={route('seller.listings.edit', listing.slug)} className="mt-5 flex h-11 items-center justify-center rounded-full bg-[#6330d4] text-sm font-semibold text-white">Edit your listing</Link> : !auth.user ? <Link href={route('login')} className="mt-5 flex h-11 items-center justify-center rounded-full bg-[#6330d4] text-sm font-semibold text-white">Log in to make an offer</Link> : auth.user.is_buyer ? <form onSubmit={(event) => { event.preventDefault(); offerForm.post(route('offers.store', listing.slug)); }} className="mt-5 border-t border-[#efedf3] pt-5"><h2 className="text-sm font-semibold text-[#302b41]">Make an offer</h2><label className="mt-3 block text-xs font-semibold text-[#514b60]">Your offer ({listing.currencyCode})<input type="number" min="0.01" step="0.01" value={offerForm.data.amount} onChange={(event) => offerForm.setData('amount', event.target.value)} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" required />{offerForm.errors.amount && <span className="mt-1 block text-xs text-red-600">{offerForm.errors.amount}</span>}</label><label className="mt-3 block text-xs font-semibold text-[#514b60]">Message to the seller<textarea value={offerForm.data.terms} onChange={(event) => offerForm.setData('terms', event.target.value)} maxLength={3000} rows={3} className="mt-1 block w-full rounded-xl border-[#e5e1eb] text-sm font-normal" placeholder="Add context or proposed terms" />{offerForm.errors.terms && <span className="mt-1 block text-xs text-red-600">{offerForm.errors.terms}</span>}</label><button type="submit" disabled={offerForm.processing} className="mt-4 h-11 w-full rounded-full bg-[#6330d4] text-sm font-semibold text-white disabled:opacity-50">{offerForm.processing ? 'Sending…' : 'Send offer'}</button><p className="mt-3 text-[10px] leading-4 text-[#938da0]">Offers start a conversation and are subject to further review and agreement.</p></form> : <p className="mt-5 text-xs leading-5 text-[#777286]">A buyer account is needed to submit an offer.</p>}
                        </aside>
                    </div>
                    {auth.user && !isOwner && <section className="mt-8 border-t border-[#ece9f1] pt-5">
                        {!reportOpen ? <button type="button" onClick={() => setReportOpen(true)} className="text-xs font-semibold text-[#777286] underline decoration-[#c9c3d2] underline-offset-4">Report an issue with this listing</button> : <form onSubmit={submitReport} className="max-w-2xl rounded-2xl border border-[#eae7ef] bg-white p-5">
                            <h2 className="text-sm font-semibold text-[#272238]">Report this listing</h2><p className="mt-1 text-xs leading-5 text-[#777286]">Reports are private and reviewed by the DealExit team.</p>
                            <label className="mt-4 block text-xs font-semibold text-[#514b60]">Reason<select value={reportForm.data.reason_code} onChange={(event) => reportForm.setData('reason_code', event.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] text-sm"><option value="misleading">Misleading information</option><option value="duplicate">Duplicate listing</option><option value="prohibited">Prohibited content</option><option value="contact_request">Requests to contact outside DealExit</option><option value="other">Other</option></select></label>
                            <label className="mt-3 block text-xs font-semibold text-[#514b60]">Details<textarea value={reportForm.data.details} onChange={(event) => reportForm.setData('details', event.target.value)} maxLength={2000} rows={3} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] text-sm" /></label>
                            {reportForm.errors.reason_code && <p className="mt-2 text-xs text-red-600">{reportForm.errors.reason_code}</p>}{reportForm.errors.details && <p className="mt-2 text-xs text-red-600">{reportForm.errors.details}</p>}
                            <div className="mt-4 flex gap-2"><button disabled={reportForm.processing} className="rounded-full bg-[#6330d4] px-4 py-2 text-xs font-semibold text-white">Send report</button><button type="button" onClick={() => setReportOpen(false)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">Cancel</button></div>
                        </form>}
                    </section>}
                </div>
            </main>
        </MarketplaceLayout>
    );
}
