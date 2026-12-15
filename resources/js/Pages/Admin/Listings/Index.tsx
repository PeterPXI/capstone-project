import { useState } from 'react';
import type { FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { BusinessCardData } from '@/Components/BusinessListingCard';

type ReviewListing = BusinessCardData & { description: string; sellerName: string; sellerEmail: string; submittedAt: string | null };

export default function AdminListings({ listings, total }: { listings: ReviewListing[]; total: number }) {
    const [rejecting, setRejecting] = useState<ReviewListing | null>(null);
    const form = useForm({ reason: '' });

    const reject = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!rejecting) return;
        form.post(route('admin.listings.reject', rejecting.slug), {
            preserveScroll: true,
            onSuccess: () => { setRejecting(null); form.reset(); },
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Listing review queue" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-6xl">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Administration</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Listing review queue</h1><p className="mt-2 text-sm text-[#777286]">Review public details before a business appears in the marketplace.</p>
                {listings.length ? <div className="mt-7 grid gap-5">{listings.map((listing) => <article key={listing.id} className="rounded-2xl border border-[#eae7ef] bg-white p-5 sm:p-6"><div className="grid gap-5 lg:grid-cols-[1fr_auto]"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#7148bf]">{listing.category} · {listing.city}, {listing.region}</p><h2 className="mt-1 text-xl font-semibold text-[#272238]">{listing.name}</h2><p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#625d70]">{listing.description}</p><p className="mt-3 text-xs text-[#888395]">Submitted by {listing.sellerName} ({listing.sellerEmail}){listing.submittedAt ? ` · ${listing.submittedAt}` : ''}</p></div><div className="flex flex-wrap gap-2 self-start"><Link href={route('businesses.show', listing.slug)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">Preview</Link><button type="button" disabled={form.processing} onClick={() => router.post(route('admin.listings.approve', listing.slug), {}, { preserveScroll: true })} className="rounded-full bg-[#6330d4] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Approve and publish</button><button type="button" onClick={() => setRejecting(listing)} className="rounded-full border border-[#f2d7d7] px-4 py-2 text-xs font-semibold text-red-700">Request changes</button></div></div></article>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">Review queue is clear</h2><p className="mt-2 text-sm text-[#777286]">There are no listings waiting for approval.</p></div>}
                <p className="mt-5 text-center text-xs text-[#888395]">{total} listing(s) waiting for review</p>
            </div></main>
            {rejecting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5" role="presentation"><form onSubmit={reject} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="reject-title"><h2 id="reject-title" className="text-lg font-semibold text-[#272238]">Request changes</h2><p className="mt-1 text-sm text-[#777286]">Explain what the seller needs to correct on “{rejecting.name}”.</p><textarea value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} minLength={8} maxLength={2000} rows={5} required className="mt-4 block w-full rounded-xl border-[#e5e1eb] text-sm" />{form.errors.reason && <p className="mt-1 text-xs text-red-600">{form.errors.reason}</p>}<div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setRejecting(null)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">Cancel</button><button type="submit" disabled={form.processing} className="rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white">Send review notes</button></div></form></div>}
        </AuthenticatedLayout>
    );
}
