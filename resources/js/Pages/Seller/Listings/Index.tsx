import { t, formatDate } from '@/lib/i18n';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination, { type PaginationLink } from '@/Components/Pagination';
import type { BusinessCardData } from '@/Components/BusinessListingCard';

type SellerListing = BusinessCardData & { status: string; moderationNotes: string | null; updatedAt: string };
const statusLabel: Record<string, string> = { draft: t("Draft"), pending_review: t("In review"), published: t("Published"), rejected: t("Changes requested"), paused: t("Paused"), sold: t("Sold"), under_offer: t("Under offer") };

export default function SellerListings({ listings }: { listings: { data: SellerListing[]; links: PaginationLink[]; current_page: number; last_page: number; total: number } }) {
    const remove = (listing: SellerListing) => {
        if (window.confirm(t('Remove “{name}” from your listings?', { name: listing.name }))) router.delete(route('seller.listings.destroy', listing.slug));
    };

    return (
        <AuthenticatedLayout>
            <Head title={t("My business listings")} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{t("Seller workspace")}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">{t("My business listings")}</h1><p className="mt-2 text-sm text-[#777286]">{t("Save drafts, follow review, and update your published opportunities.")}</p></div><Link href={route('seller.listings.create')} className="rounded-full bg-[#6330d4] px-5 py-3 text-sm font-semibold text-white">{t("Create a listing")}</Link></div>
                {listings.data.length ? <div className="mt-7 grid gap-4">{listings.data.map((listing) => <article key={listing.id} className="grid gap-4 rounded-2xl border border-[#eae7ef] bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold text-[#272238]">{listing.name}</h2><span className="rounded-full bg-[#f2edfb] px-2.5 py-1 text-[10px] font-semibold text-[#6330d4]">{statusLabel[listing.status] ?? listing.status}</span></div><p className="mt-1 text-xs text-[#777286]">{t(listing.category)} · {listing.city}{listing.region ? `, ${listing.region}` : ''} · {t('Updated {date}', { date: formatDate(listing.updatedAt) })}</p>{listing.moderationNotes && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900"><strong>{t("Review notes:")}</strong> {listing.moderationNotes}</p>}</div><div className="flex flex-wrap gap-2"><Link href={route('businesses.show', listing.slug)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">{t("Preview")}</Link>{['draft', 'rejected', 'published', 'paused'].includes(listing.status) && <Link href={route('seller.listings.edit', listing.slug)} className="rounded-full border border-[#d7c9ef] px-4 py-2 text-xs font-semibold text-[#6330d4]">{t("Edit")}</Link>}{!['sold', 'under_offer'].includes(listing.status) && <button type="button" onClick={() => remove(listing)} className="rounded-full border border-[#f2d7d7] px-4 py-2 text-xs font-semibold text-red-700">{t("Remove")}</button>}</div></article>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">{t("You haven’t created a listing yet")}</h2><p className="mt-2 text-sm text-[#777286]">{t("Start with a draft. You can review it before sending it for approval.")}</p><Link href={route('seller.listings.create')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">{t("Create your first listing")}</Link></div>}
                <Pagination links={listings.links} />
            </div></main>
        </AuthenticatedLayout>
    );
}
