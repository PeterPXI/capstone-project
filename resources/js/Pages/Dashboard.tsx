import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { User } from '@/types';

type RecentListing = { id: number; title: string; slug: string; status: string; asking_price: string; currency_code: string; updated_at: string; category: { name: string } | null };

const labels: Record<string, string> = { draft: 'Draft', pending_review: 'In review', published: 'Published', rejected: 'Changes requested', paused: 'Paused', sold: 'Sold' };

const statIcons: Record<string, React.ReactNode> = {
    'My business listings': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.5"/><path d="M7 8h6M7 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    'Listings in review': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M10 6v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    'Saved opportunities': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M16.8 7.8c0 3.6-6.8 8.2-6.8 8.2s-6.8-4.6-6.8-8.2a3.8 3.8 0 0 1 6.8-2.3 3.8 3.8 0 0 1 6.8 2.3Z" stroke="currentColor" strokeWidth="1.5"/></svg>,
    'Offers sent': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M17 3 3 9l5.5 2.5m8.5-8.5-8.5 8.5m8.5-8.5L11.5 17l-3-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    'Offers received': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M3 17 17 11l-5.5-2.5M3 17l8.5-8.5M3 17 8.5 3l3 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    'Deals': <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none"><path d="M3 10.5 7.5 15 17 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

export default function Dashboard({ auth, stats, recentListings }: { auth: { user: User }; stats: { listings: number; inReview: number; favorites: number; offersReceived: number; offersSent: number; deals: number }; recentListings: RecentListing[] }) {
    const user = auth.user;

    return (
        <AuthenticatedLayout>
            <Head title="Your DealExit dashboard" />
            <main className="min-h-screen bg-[#fcfbfe] px-4 py-6 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl">
                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Your DealExit workspace</p>
                            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#211b34] sm:text-3xl">
                                Welcome, {user.name.split(' ')[0]}
                            </h1>
                            <p className="mt-1 text-sm text-[#777286]">Keep your opportunities and next steps in one place.</p>
                        </div>
                        {user.is_seller && (
                            <Link href={route('seller.listings.create')} className="inline-flex h-11 items-center justify-center rounded-full bg-[#6330d4] px-5 text-sm font-semibold text-white transition hover:bg-[#5424c3] sm:self-auto">
                                <svg className="mr-2 h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4v12m-6-6h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                                Create a listing
                            </Link>
                        )}
                    </div>

                    {/* Stats grid */}
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-3">
                        {[
                            { label: 'My business listings', value: stats.listings, href: route('seller.listings.index'), show: user.is_seller },
                            { label: 'Listings in review', value: stats.inReview, href: route('seller.listings.index'), show: user.is_seller },
                            { label: 'Saved opportunities', value: stats.favorites, href: route('businesses.index'), show: true },
                            { label: 'Offers sent', value: stats.offersSent, href: route('offers.index'), show: true },
                            { label: 'Offers received', value: stats.offersReceived, href: route('offers.index'), show: user.is_seller },
                            { label: 'Deals', value: stats.deals, href: route('deals.index'), show: true },
                        ].filter((item) => item.show).map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="group rounded-2xl border border-[#eae7ef] bg-white p-4 transition hover:border-[#d7c9ef] hover:shadow-sm sm:p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f3f8] text-[#777286] transition group-hover:bg-[#f2edfb] group-hover:text-[#6330d4]">
                                        {statIcons[item.label] ?? statIcons['Deals']}
                                    </span>
                                </div>
                                <p className="mt-3 text-xs font-medium text-[#777286]">{item.label}</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-[#211b34] sm:text-3xl">{item.value}</p>
                                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6330d4] opacity-0 transition group-hover:opacity-100">
                                    Open <span aria-hidden="true">→</span>
                                </span>
                            </Link>
                        ))}
                    </div>

                    {/* Content grid */}
                    <div className="mt-6 grid gap-5 sm:mt-8 lg:grid-cols-[1.3fr_.7fr]">
                        {/* Recent listings */}
                        <section className="rounded-2xl border border-[#eae7ef] bg-white p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-[#272238]">Recent listings</h2>
                                    <p className="mt-1 text-xs text-[#888395]">The latest changes to your seller workspace.</p>
                                </div>
                                {user.is_seller && (
                                    <Link href={route('seller.listings.index')} className="text-xs font-semibold text-[#6330d4]">View all</Link>
                                )}
                            </div>
                            {recentListings.length ? (
                                <div className="mt-4 divide-y divide-[#f0eef4]">
                                    {recentListings.map((listing) => (
                                        <div key={listing.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                                            <div className="min-w-0">
                                                <Link href={route('businesses.show', listing.slug)} className="block truncate font-semibold text-[#302b41] hover:text-[#6330d4]">
                                                    {listing.title}
                                                </Link>
                                                <p className="mt-1 text-xs text-[#888395]">
                                                    {listing.category?.name ?? 'Other'} · Updated {new Date(listing.updated_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className="w-fit rounded-full bg-[#f2edfb] px-3 py-1.5 text-[10px] font-semibold text-[#6330d4]">
                                                {labels[listing.status] ?? listing.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-5 rounded-xl bg-[#faf9fc] p-6 text-center sm:p-7">
                                    <p className="text-sm font-semibold text-[#302b41]">Your listing workspace is ready</p>
                                    <p className="mt-1 text-xs text-[#888395]">Create a draft when you're ready to share a business.</p>
                                    {user.is_seller && (
                                        <Link href={route('seller.listings.create')} className="mt-4 inline-flex rounded-full bg-[#6330d4] px-4 py-2 text-xs font-semibold text-white">
                                            Start a listing
                                        </Link>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* What's next card */}
                        <section className="rounded-2xl bg-[#211b34] p-5 text-white sm:p-6">
                            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#c7b4f0]">What's next</p>
                            <h2 className="mt-3 text-xl font-semibold">Find a good next move.</h2>
                            <p className="mt-2 text-sm leading-6 text-[#c4bdcf]">
                                Browse owner shared businesses, save opportunities, and build your plan for the next chapter.
                            </p>
                            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                                <Link href={route('businesses.index')} className="inline-flex justify-center rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#34264e]">
                                    Explore businesses
                                </Link>
                                {user.is_buyer && (
                                    <Link href={route('recommendations.index')} className="inline-flex justify-center rounded-full border border-white/30 px-4 py-2.5 text-xs font-semibold text-white">
                                        My matches
                                    </Link>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </AuthenticatedLayout>
    );
}
