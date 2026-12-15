import { t, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import BusinessListingCard, { type BusinessCardData } from '@/Components/BusinessListingCard';
import { icons } from '@/Components/Sidebar';
import type { PageProps } from '@/types';

type RecentListing = { id: number; title: string; slug: string; status: string; updated_at: string; category: { name: string } | null };
type RecentOffer = { id: number; title: string; amount: number; currencyCode: string; status: string; needsResponse: boolean };
type Stats = { listings: number; inReview: number; favorites: number; offersReceived: number; offersSent: number; deals: number };
const labels: Record<string, string> = { draft: 'Draft', pending_review: 'In review', published: 'Published', rejected: 'Changes requested', paused: 'Paused', sold: 'Sold', under_offer: 'Under offer', pending: 'Waiting for seller', countered: 'Counteroffer', accepted: 'Accepted', withdrawn: 'Withdrawn' };
const panel = 'min-w-0 rounded-2xl border border-[#e9e5ef] bg-white p-5 sm:p-6';
const action = 'text-xs font-semibold text-[#6330d4]';

export default function Dashboard({ auth, notifications, stats, recentListings, savedListings, recentOffers }: PageProps<{
    stats: Stats; recentListings: RecentListing[]; savedListings: BusinessCardData[]; recentOffers: RecentOffer[];
}>) {
    const user = auth.user;
    const metrics = [
        { label: 'My listings', value: stats.listings, href: route('seller.listings.index'), icon: icons.listings, show: user.is_seller },
        { label: 'In review', value: stats.inReview, href: route('seller.listings.index'), icon: icons.updates, show: user.is_seller },
        { label: 'Saved opportunities', value: stats.favorites, href: '#saved-opportunities', icon: icons.explore, show: user.is_buyer },
        { label: 'Offers sent', value: stats.offersSent, href: route('offers.index'), icon: icons.offers, show: user.is_buyer },
        { label: 'Offers received', value: stats.offersReceived, href: route('offers.index'), icon: icons.offers, show: user.is_seller },
        { label: 'Your deals', value: stats.deals, href: route('deals.index'), icon: icons.deals, show: true },
    ].filter((metric) => metric.show);

    return (
        <AuthenticatedLayout>
            <Head title={t("Your dashboard")} />
            <main className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <section className="relative overflow-hidden rounded-3xl bg-[#25183f] p-6 text-white sm:p-8">
                    <div aria-hidden="true" className="pointer-events-none absolute -end-12 -top-24 h-72 w-72 rounded-full bg-[#8054d9]/25 blur-3xl" />
                    <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
                        <div className="max-w-xl">
                            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#cbb8f0]">{t(user.is_seller && user.is_buyer ? 'Your business hub' : user.is_seller ? 'Seller workspace' : 'Buyer workspace')}</p>
                            <h1 className="mt-3 break-words text-3xl font-semibold tracking-tight sm:text-4xl">{t('Welcome back, {name}.', { name: user.name.split(' ')[0] })}</h1>
                            <p className="mt-3 text-sm leading-6 text-[#c9c1d6]">{t("Your offers, conversations, and latest updates. Everything you need for your next move.")}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link href={route(user.is_seller ? 'seller.listings.create' : 'recommendations.index')} className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#442776]">{t(user.is_seller ? '+ Create a listing' : 'Find my matches')}</Link>
                            <Link href={route('offers.index')} className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">{t("View my offers →")}</Link>
                        </div>
                    </div>
                </section>
                <section aria-label={t("Account overview")} className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                    {metrics.map((metric) => {
                        const content = <><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2edfb] text-[#6330d4]">{metric.icon}</span><p className="mt-4 text-xs font-medium text-[#777286]">{t(metric.label)}</p><div className="mt-1 flex items-end justify-between"><p className="text-3xl font-semibold tracking-tight text-[#211b34]">{formatNumber(metric.value)}</p><span aria-hidden="true" className="text-[#9c87bd]">↗</span></div></>;
                        const className = 'min-w-0 rounded-2xl border border-[#e9e5ef] bg-white p-4 transition hover:border-[#cbb7ef] hover:shadow-sm sm:p-5';
                        return metric.href.startsWith('#') ? <a key={metric.label} href={metric.href} className={className}>{content}</a> : <Link key={metric.label} href={metric.href} className={className}>{content}</Link>;
                    })}
                </section>
                <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                    <section className={panel}>
                        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#211b34]">{t("Your latest offers")}</h2><p className="mt-1 text-xs text-[#777286]">{t("Follow your negotiations and responses.")}</p></div><Link href={route('offers.index')} className={action}>{t("View all →")}</Link></div>
                        {recentOffers.length ? <div className="mt-4 divide-y divide-[#f0edf4]">{recentOffers.map((offer) => <Link key={offer.id} href={route('offers.index')} className="flex flex-wrap items-center justify-between gap-3 rounded-lg py-4 hover:bg-[#faf9fc]"><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold text-[#302b41]">{offer.title}</p><p className="mt-1 text-xs text-[#777286]">{formatCurrency(offer.amount, offer.currencyCode)}</p></div><span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${offer.needsResponse ? 'bg-amber-50 text-amber-800' : 'bg-[#f2edfb] text-[#6330d4]'}`}>{t(offer.needsResponse ? 'Response needed' : labels[offer.status] ?? offer.status)}</span></Link>)}</div> : <div className="mt-5 rounded-xl bg-[#f8f7fb] p-6 text-center"><p className="text-sm font-semibold text-[#302b41]">{t("No negotiations yet")}</p><p className="mt-2 text-xs leading-5 text-[#777286]">{t(user.is_buyer ? 'Explore a business and send an offer to start a conversation.' : 'Offers from interested buyers will appear here.')}</p><Link href={route(user.is_buyer ? 'businesses.index' : 'seller.listings.index')} className={`mt-4 inline-block ${action}`}>{t(user.is_buyer ? 'Explore opportunities →' : 'Manage my listings →')}</Link></div>}
                    </section>
                    <section className={panel}>
                        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#211b34]">{t("News & updates")}</h2><p className="mt-1 text-xs text-[#777286]">{t('{count} unread account updates', { count: formatNumber(notifications.unreadCount) })}</p></div><Link href={route('notifications.index')} className={action}>{t("View all →")}</Link></div>
                        {notifications.items.length ? <div className="mt-4 divide-y divide-[#f0edf4]">{notifications.items.map((item) => <Link href={item.url} key={item.id} className="flex gap-3 rounded-lg py-4 hover:bg-[#faf9fc]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#6330d4]" /><div className="min-w-0"><p className="break-words text-sm font-semibold text-[#302b41]">{item.title}</p><p className="mt-1 break-words text-xs leading-5 text-[#777286]">{item.body}</p><time dateTime={item.createdAt} className="mt-2 block text-[10px] text-[#9993a4]">{formatDate(item.createdAt)}</time></div></Link>)}</div> : <div className="mt-5 rounded-xl bg-[#f8f7fb] p-6 text-center"><p className="text-sm font-semibold text-[#302b41]">{t("You're all caught up")}</p><p className="mt-2 text-xs leading-5 text-[#777286]">{t("New messages, offers, and deal progress will appear here.")}</p><Link href={route('conversations.index')} className={`mt-4 inline-block ${action}`}>{t("Open messages →")}</Link></div>}
                    </section>
                </div>
                {user.is_seller && <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold text-[#211b34]">{t("Your recent listings")}</h2><Link href={route('seller.listings.index')} className={action}>{t("Manage listings →")}</Link></div>{recentListings.length ? <div className="mt-4 divide-y divide-[#f0edf4]">{recentListings.map((listing) => <Link key={listing.id} href={route('businesses.show', listing.slug)} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="break-words text-sm font-semibold text-[#302b41]">{listing.title}</p><p className="mt-1 text-xs text-[#777286]">{t(listing.category?.name ?? 'Other')} · {formatDate(listing.updated_at)}</p></div><span className="rounded-full bg-[#f2edfb] px-3 py-1.5 text-[10px] font-semibold text-[#6330d4]">{t(labels[listing.status] ?? listing.status)}</span></Link>)}</div> : <p className="mt-4 rounded-xl bg-[#f8f7fb] p-6 text-sm text-[#777286]">{t("Create your first draft to start your seller journey.")}</p>}</section>}
                {user.is_buyer && <section id="saved-opportunities" className="scroll-mt-24"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#211b34]">{t("Your saved opportunities")}</h2><p className="mt-1 text-xs text-[#777286]">{t("Revisit the businesses on your shortlist.")}</p></div><Link href={route('recommendations.index')} className={action}>{t("More matches →")}</Link></div>{savedListings.length ? <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{savedListings.map((listing) => <BusinessListingCard key={listing.id} listing={listing} saved />)}</div> : <div className="rounded-2xl border border-dashed border-[#d8cfea] bg-white p-7 text-center"><p className="text-sm font-semibold text-[#302b41]">{t("Build your shortlist")}</p><p className="mt-1 text-xs leading-5 text-[#777286]">{t("Save businesses while you browse and return to them here.")}</p><Link href={route('businesses.index')} className="mt-4 inline-flex rounded-xl bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">{t("Explore businesses")}</Link></div>}</section>}
            </main>
        </AuthenticatedLayout>
    );
}
