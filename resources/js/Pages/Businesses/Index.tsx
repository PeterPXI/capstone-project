import { useState } from 'react';
import type { FormEvent } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import BusinessListingCard, { type BusinessCardData } from '@/Components/BusinessListingCard';
import type { PageProps } from '@/types';

type Category = { name: string; slug: string };
type PaginationLink = { url: string | null; label: string; active: boolean };

export default function BusinessesIndex({ auth, listings, categories, filters, savedListingIds, savedSearches }: PageProps<{
    listings: { data: BusinessCardData[]; links: PaginationLink[]; current_page: number; last_page: number; total: number };
    categories: Category[];
    filters: { search?: string; location?: string; category?: string; min_price?: string; max_price?: string; min_revenue?: string; max_revenue?: string; min_profit?: string; max_profit?: string; currency?: string; sort?: string };
    savedListingIds: number[];
    savedSearches: { id: number; name: string; criteria: Record<string, string | number> }[];
}>) {
    const [saved, setSaved] = useState<number[]>(savedListingIds);
    const [search, setSearch] = useState(filters.search ?? '');
    const [location, setLocation] = useState(filters.location ?? '');
    const [category, setCategory] = useState(filters.category ?? '');
    const [minPrice, setMinPrice] = useState(filters.min_price ?? '');
    const [maxPrice, setMaxPrice] = useState(filters.max_price ?? '');
    const [minRevenue, setMinRevenue] = useState(filters.min_revenue ?? '');
    const [maxRevenue, setMaxRevenue] = useState(filters.max_revenue ?? '');
    const [minProfit, setMinProfit] = useState(filters.min_profit ?? '');
    const [maxProfit, setMaxProfit] = useState(filters.max_profit ?? '');
    const [currency, setCurrency] = useState(filters.currency ?? 'USD');
    const [sort, setSort] = useState(filters.sort ?? 'newest');
    const [searchName, setSearchName] = useState('');

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(route('businesses.index'), {
            search: search || undefined,
            location: location || undefined,
            category: category || undefined,
            min_price: minPrice || undefined,
            max_price: maxPrice || undefined,
            min_revenue: minRevenue || undefined,
            max_revenue: maxRevenue || undefined,
            min_profit: minProfit || undefined,
            max_profit: maxProfit || undefined,
            currency: minPrice || maxPrice || minRevenue || maxRevenue || minProfit || maxProfit ? currency : undefined,
            sort: sort === 'newest' ? undefined : sort,
        }, { preserveState: true, replace: true });
    };

    const toggleSaved = (listing: BusinessCardData) => {
        if (!auth.user) {
            router.get(route('login'));
            return;
        }

        const isSaved = saved.includes(listing.id);
        setSaved((current) => isSaved ? current.filter((id) => id !== listing.id) : [...current, listing.id]);
        const url = route(isSaved ? 'businesses.unfavorite' : 'businesses.favorite', listing.slug);
        if (isSaved) router.delete(url, { preserveScroll: true });
        else router.post(url, {}, { preserveScroll: true });
    };

    return (
        <MarketplaceLayout>
            <Head title="Explore businesses" />
            <div className="min-h-screen bg-[#fcfbfe]">
                <section className="border-b border-[#ece9f1] bg-white">
                    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                        <Link href="/" className="text-sm font-semibold text-[#6330d4]">← DealExit</Link>
                        <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#7148bf]">Marketplace</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34] sm:text-4xl">Explore business opportunities</h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777286]">Compare owner shared opportunities and find a business that fits your plans.</p>
                        <form onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border border-[#eae7ef] bg-[#fcfbfe] p-4 sm:grid-cols-2 lg:grid-cols-6">
                            <label className="text-xs font-semibold text-[#5e586b] lg:col-span-2">Business or keyword<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cafe, retail, services..." className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label>
                            <label className="text-xs font-semibold text-[#5e586b]">Location<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or country" className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label>
                            <label className="text-xs font-semibold text-[#5e586b]">Category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal"><option value="">All categories</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
                            <label className="text-xs font-semibold text-[#5e586b]">Currency<select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal"><option>USD</option><option>EGP</option><option>EUR</option><option>GBP</option><option>SAR</option><option>AED</option></select></label>
                            <div className="grid grid-cols-2 gap-2 lg:col-span-1"><label className="text-xs font-semibold text-[#5e586b]">Min price<input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label><label className="text-xs font-semibold text-[#5e586b]">Max price<input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label></div>
                            <button type="submit" className="rounded-xl bg-[#6330d4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5424c3] sm:col-span-2 lg:col-span-6 lg:justify-self-end">Apply filters</button>
                            <details className="sm:col-span-2 lg:col-span-6"><summary className="cursor-pointer text-xs font-semibold text-[#6330d4]">Revenue, profit and sorting options</summary><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><label className="text-xs font-semibold text-[#5e586b]">Min monthly revenue<input type="number" min="0" step="0.01" value={minRevenue} onChange={(e) => setMinRevenue(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label><label className="text-xs font-semibold text-[#5e586b]">Max monthly revenue<input type="number" min="0" step="0.01" value={maxRevenue} onChange={(e) => setMaxRevenue(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label><label className="text-xs font-semibold text-[#5e586b]">Min monthly profit<input type="number" step="0.01" value={minProfit} onChange={(e) => setMinProfit(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label><label className="text-xs font-semibold text-[#5e586b]">Max monthly profit<input type="number" step="0.01" value={maxProfit} onChange={(e) => setMaxProfit(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal" /></label><label className="text-xs font-semibold text-[#5e586b]">Sort by<select value={sort} onChange={(e) => setSort(e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal"><option value="newest">Newest</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="profit_high">Monthly profit: high to low</option></select></label></div></details>
                            {auth.user?.is_buyer && <div className="flex flex-col gap-2 border-t border-[#eae7ef] pt-3 sm:flex-row sm:items-end sm:justify-end sm:col-span-2 lg:col-span-6"><label className="text-xs font-semibold text-[#5e586b]">Save this search<input value={searchName} onChange={(event) => setSearchName(event.target.value)} maxLength={120} placeholder="e.g. Cairo cafés under $100k" className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] bg-white text-sm font-normal sm:w-72" /></label><button type="button" disabled={!searchName.trim()} onClick={() => router.post(route('saved-searches.store'), { name: searchName.trim(), criteria: { search, location, category, min_price: minPrice, max_price: maxPrice, min_revenue: minRevenue, max_revenue: maxRevenue, min_profit: minProfit, max_profit: maxProfit, currency: minPrice || maxPrice || minRevenue || maxRevenue || minProfit || maxProfit ? currency : '', sort } }, { preserveScroll: true, onSuccess: () => setSearchName('') })} className="rounded-xl border border-[#d9cdef] px-5 py-3 text-sm font-semibold text-[#6330d4] disabled:opacity-40">Save search</button></div>}
                        </form>
                        {!!savedSearches.length && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-[#777286]">Saved searches</span>{savedSearches.map((item) => <span key={item.id} className="inline-flex items-center gap-1 rounded-full bg-[#f3effa] pl-3 pr-1 py-1 text-xs text-[#514b60]"><Link href={route('businesses.index', item.criteria)} className="font-semibold text-[#6330d4]">{item.name}</Link><button type="button" aria-label={`Remove saved search ${item.name}`} onClick={() => router.delete(route('saved-searches.destroy', item.id), { preserveScroll: true })} className="rounded-full px-2 py-1 text-[#9993a4] hover:bg-white hover:text-red-700">×</button></span>)}</div>}
                    </div>
                </section>
                <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
                    <div className="mb-5 flex items-center justify-between"><p className="text-sm text-[#777286]"><strong className="text-[#302b41]">{listings.total}</strong> published opportunities</p>{auth.user?.is_seller && <Link href={route('seller.listings.create')} className="rounded-full bg-[#211b34] px-4 py-2.5 text-xs font-semibold text-white">List a business</Link>}</div>
                    {listings.data.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{listings.data.map((listing) => <BusinessListingCard key={listing.id} listing={listing} saved={saved.includes(listing.id)} onSave={() => toggleSaved(listing)} />)}</div> : <div className="rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">No businesses match these filters</h2><p className="mt-2 text-sm text-[#777286]">Try removing a filter or check back for new opportunities.</p><Link href={route('businesses.index')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">Clear filters</Link></div>}
                    {listings.last_page > 1 && <nav aria-label="Pagination" className="mt-8 flex flex-wrap justify-center gap-2">{listings.links.map((link, index) => <button key={`${index}-${link.label}`} type="button" disabled={!link.url} onClick={() => link.url && router.visit(link.url, { preserveScroll: true })} className={`min-w-9 rounded-lg border px-3 py-2 text-xs ${link.active ? 'border-[#6330d4] bg-[#6330d4] text-white' : 'border-[#e5e1eb] bg-white text-[#5e586b]'} disabled:opacity-40`} dangerouslySetInnerHTML={{ __html: link.label }} />)}</nav>}
                </section>
            </div>
        </MarketplaceLayout>
    );
}
