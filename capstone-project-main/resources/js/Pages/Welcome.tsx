import { t, formatNumber, formatCurrency } from '@/lib/i18n';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import type { PageProps } from '@/types';
import LanguageSwitcher from '@/Components/LanguageSwitcher';

type Listing = {
    id: number;
    slug: string;
    name: string;
    category: string;
    city: string;
    region: string;
    isRemote?: boolean;
    price: number;
    currencyCode: string;
    revenue: number | null;
    profit: number | null;
    age: string;
    image: string | null;
    imageAlt: string;
    label?: string;
};

type Category = { id: number; name: string; slug: string };
const fallbackImages = [
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85',
];

function ArrowIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg className={`${className} rtl:rotate-180`} viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 10h12m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function SearchIcon({ className = 'h-5 w-5' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
            <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function HeartIcon({ filled }: { filled: boolean }) {
    return (
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} aria-hidden="true">
            <path d="M20.8 8.8c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function Brand({ light = false }: { light?: boolean }) {
    return (
        <a href="#top" className="inline-flex items-center" aria-label={t("DealExit home")}>
            <img
                src="/images/dealexit-logo.png"
                alt="DealExit"
                className={`h-auto w-[156px] ${light ? 'brightness-0 invert' : ''}`}
            />
        </a>
    );
}

function ListingCard({ listing, saved, onSave }: { listing: Listing; saved: boolean; onSave: () => void }) {
    return (
        <article className="group overflow-hidden rounded-[20px] border border-[#eceaf2] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(26,20,52,.10)]">
            <div className="relative h-[218px] overflow-hidden bg-[#f1edf8]">
                <img
                    src={listing.image ?? fallbackImages[listing.id % fallbackImages.length]}
                    alt={listing.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10101a]/25 via-transparent to-transparent" />
                {listing.label && (
                    <span className="absolute bottom-4 start-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold tracking-[.01em] text-[#282237] shadow-sm backdrop-blur">
                        <span className="me-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#6936df] align-middle" />
                        {t(listing.label)}
                    </span>
                )}
                <button
                    type="button"
                    onClick={onSave}
                    aria-label={saved ? t('Remove {name} from saved listings', { name: listing.name }) : t('Save {name}', { name: listing.name })}
                    aria-pressed={saved}
                    className={`absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/95 transition hover:scale-105 ${saved ? 'text-[#6936df]' : 'text-[#696576]'}`}
                >
                    <HeartIcon filled={saved} />
                </button>
            </div>
            <div className="p-5 pb-[18px]">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.12em] text-[#777286]">
                    <span>{t(listing.category)}</span><span className="h-1 w-1 rounded-full bg-[#bbb6c7]" />
                    <span>{listing.city}, {listing.region}</span>
                </div>
                <Link href={route('businesses.show', listing.slug)} className="mt-0.5 block truncate text-[18px] font-semibold tracking-[-.03em] text-[#1b1930] hover:text-[#6330d4]">{listing.name}</Link>
                <div className="mt-4 flex items-end justify-between border-t border-[#f0eef4] pt-4">
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#8a8696]">{t("Asking price")}</p>
                        <p className="mt-1 text-[20px] font-bold tracking-[-.04em] text-[#1b1930]">{formatCurrency(listing.price, listing.currencyCode)}</p>
                    </div>
                    <span className="mb-1 text-xs font-medium text-[#6f6a7c]">{listing.age.match(/^(\d+) years operating$/) ? t('{years} years operating', { years: formatNumber(Number(listing.age.match(/^(\d+) years operating$/)?.[1])) }) : t(listing.age)}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f8f7fb] p-3.5">
                    <div>
                        <p className="text-[10px] font-medium text-[#888395]">{t("Monthly revenue")}</p>
                        <p className="mt-1 text-sm font-semibold text-[#302b41]">{formatCurrency(listing.revenue, listing.currencyCode)}</p>
                    </div>
                    <div className="border-s border-[#e9e6ef] ps-3">
                        <p className="text-[10px] font-medium text-[#888395]">{t("Monthly profit")}</p>
                        <p className="mt-1 text-sm font-semibold text-[#302b41]">{formatCurrency(listing.profit, listing.currencyCode)}</p>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default function Welcome({ auth, canLogin, canRegister, listings, categories, savedListingIds }: PageProps<{
    canLogin: boolean;
    canRegister: boolean;
    listings: Listing[];
    categories: Category[];
    savedListingIds: number[];
}>) {
    const [query, setQuery] = useState('');
    const [location, setLocation] = useState('');
    const [activeCategory, setActiveCategory] = useState('All opportunities');
    const [maxPrice, setMaxPrice] = useState<number | null>(null);
    const [savedListings, setSavedListings] = useState<number[]>(savedListingIds);
    const [showSavedOnly, setShowSavedOnly] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        try {
            if (!auth.user) {
                const stored = window.localStorage.getItem('dealexit-saved-listings');
                if (stored) {
                    const parsed: unknown = JSON.parse(stored);
                    if (Array.isArray(parsed)) setSavedListings(parsed.filter((id): id is number => Number.isInteger(id)));
                }
            }
        } catch {
            setSavedListings([]);
        }
    }, [auth.user]);

    const filteredListings = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const normalizedLocation = location.trim().toLowerCase();
        return listings.filter((listing) => {
            const matchesCategory = activeCategory === 'All opportunities' || listing.category === activeCategory;
            const matchesQuery =
                !normalizedQuery ||
                `${listing.name} ${listing.category} ${t(listing.category)} ${listing.city} ${listing.region}`.toLowerCase().includes(normalizedQuery) ||
                (normalizedQuery === 'remote' && Boolean(listing.isRemote));
            const matchesLocation = !normalizedLocation || `${listing.city} ${listing.region}`.toLowerCase().includes(normalizedLocation);
            const matchesBudget = maxPrice === null || listing.price <= maxPrice;
            const matchesSaved = !showSavedOnly || savedListings.includes(listing.id);
            return matchesCategory && matchesQuery && matchesLocation && matchesBudget && matchesSaved;
        });
    }, [activeCategory, listings, location, maxPrice, query, savedListings, showSavedOnly]);

    const toggleSaved = (listing: Listing) => {
        const id = listing.id;
        const wasSaved = savedListings.includes(id);
        setSavedListings((current) => {
            const next = current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id];
            if (!auth.user) {
                try {
                    window.localStorage.setItem('dealexit-saved-listings', JSON.stringify(next));
                } catch {
                    // The saved state remains usable for this page even when storage is unavailable.
                }
            }
            return next;
        });

        if (auth.user) {
            const url = route(wasSaved ? 'businesses.unfavorite' : 'businesses.favorite', listing.slug);
            if (wasSaved) router.delete(url, { preserveScroll: true });
            else router.post(url, {}, { preserveScroll: true });
        }
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(route('businesses.index'), {
            search: query || undefined,
            location: location || undefined,
        });
    };

    return (
        <>
            <Head title={t("Find your next business opportunity")}>
                <meta name="description" content={t("Discover thoughtfully presented businesses for sale. DealExit helps owners find a better exit and buyers find their next opportunity.")} />
            </Head>
            <main id="top" className="min-h-screen overflow-hidden bg-[#fcfbfe] text-[#1b1930]">
                <header className="relative z-20 border-b border-[#f0edf5] bg-white/90 backdrop-blur-xl">
                    <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between px-5 sm:px-8 xl:px-10">
                        <Brand />
                        <nav className="hidden items-center gap-9 md:flex" aria-label={t("Main navigation")}>
                            <a href="#opportunities" className="text-[13px] font-medium text-[#5d586b] transition hover:text-[#602bd3]">{t("Explore businesses")}</a>
                            <a href="#how-it-works" className="text-[13px] font-medium text-[#5d586b] transition hover:text-[#602bd3]">{t("How it works")}</a>
                            <a href="#dealexit-ai" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5d586b] transition hover:text-[#602bd3]">
                                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#f1eaff] text-[#6b35dc]">✦</span>{t("Insights preview")} </a>
                        </nav>
                        <div className="hidden items-center gap-5 md:flex">
                            <LanguageSwitcher />
                            {auth.user ? (
                                <Link href={route('dashboard')} className="rounded-full bg-[#6330d4] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(99,48,212,.18)] transition hover:-translate-y-0.5 hover:bg-[#5424c3]">{t("My dashboard")}</Link>
                            ) : (
                                <>
                                    {canLogin && (
                                        <Link href={route('login')} className="text-[13px] font-semibold text-[#514a61] transition hover:text-[#602bd3]">{t("Log in")}</Link>
                                    )}
                                    {canRegister && (
                                        <Link href={route('register')} className="rounded-full bg-[#6330d4] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(99,48,212,.18)] transition hover:-translate-y-0.5 hover:bg-[#5424c3]">{t("Get started")}</Link>
                                    )}
                                </>
                            )}
                        </div>
                        <button type="button" aria-label={t("Toggle navigation")} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ebe8f0] text-[#302b41] md:hidden">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={mobileMenuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                        </button>
                    </div>
                    {mobileMenuOpen && (
                        <nav className="absolute start-0 end-0 top-full grid gap-4 border-t border-[#f0edf5] bg-white px-6 py-5 shadow-lg md:hidden" aria-label={t("Mobile navigation")}>
                            <LanguageSwitcher />
                            <a onClick={() => setMobileMenuOpen(false)} href="#opportunities" className="text-sm font-medium">{t("Explore businesses")}</a>
                            <a onClick={() => setMobileMenuOpen(false)} href="#how-it-works" className="text-sm font-medium">{t("How it works")}</a>
                            <a onClick={() => setMobileMenuOpen(false)} href="#dealexit-ai" className="text-sm font-medium">{t("Insights preview")}</a>
                            {auth.user ? (
                                <Link href={route('dashboard')} className="text-sm font-semibold text-[#6330d4]">{t("My dashboard")} <ArrowIcon className="ms-1 inline h-4 w-4" /></Link>
                            ) : (
                                <>
                                    {canLogin && <Link href={route('login')} className="text-sm font-medium">{t("Log in")}</Link>}
                                    {canRegister && <Link href={route('register')} className="text-sm font-semibold text-[#6330d4]">{t("Create an account")} <ArrowIcon className="ms-1 inline h-4 w-4" /></Link>}
                                </>
                            )}
                        </nav>
                    )}
                </header>

                <section className="relative mx-auto max-w-[1280px] px-5 pb-[70px] pt-14 sm:px-8 sm:pb-[86px] sm:pt-[78px] xl:px-10">
                    <div className="pointer-events-none absolute -end-[90px] top-[2%] h-[550px] w-[550px] rounded-full bg-[radial-gradient(circle,rgba(127,84,226,.14)_0%,rgba(234,225,250,.16)_48%,transparent_70%)]" />
                    <div className="relative grid items-center gap-11 lg:grid-cols-[1.02fr_.98fr] lg:gap-8">
                        <div className="max-w-[610px] pb-2">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e7def7] bg-white px-3.5 py-2 shadow-[0_4px_16px_rgba(60,35,105,.04)]">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f1eaff] text-[11px] text-[#642bd6]">✦</span>
                                <span className="text-[11px] font-semibold tracking-[.035em] text-[#5a4b78]">{t("A smarter marketplace for business exits")}</span>
                            </div>
                            <h1 className="max-w-[620px] text-[45px] font-semibold leading-[1.04] tracking-[-.065em] text-[#19172a] sm:text-[58px] lg:text-[66px]">{t("A good business")} <span className="relative mx-2 inline-block whitespace-nowrap text-[#6330d4]">{t("deserves")} <svg className="absolute -bottom-2 start-1 end-0 h-[11px] w-[calc(100%-8px)] text-[#b69aef]" viewBox="0 0 250 12" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8.5C67 2 179 1 246 6.5" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>
                                </span>{t("a better exit.")} </h1>
                            <p className="mt-6 max-w-[500px] text-[15px] leading-[1.8] text-[#706b7d] sm:text-[16px]">{t("Find the right next owner for the business you built, or discover an opportunity ready for its next chapter.")} </p>
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <a href="#opportunities" className="inline-flex h-[49px] items-center gap-2 rounded-full bg-[#6330d4] px-6 text-[13px] font-semibold text-white shadow-[0_9px_22px_rgba(99,48,212,.22)] transition hover:-translate-y-0.5 hover:bg-[#5424c3]">{t("Explore opportunities")} <ArrowIcon /></a>
                                {canRegister && <Link href={route('register')} className="inline-flex h-[49px] items-center justify-center rounded-full border border-[#dfdce7] bg-white px-6 text-[13px] font-semibold text-[#433d52] transition hover:border-[#bca8e7] hover:text-[#6330d4]">{t("I’m here to sell")}</Link>}
                            </div>
                            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#e9e6ef] pt-5 text-[11px] font-medium text-[#746e80]">
                                <span className="inline-flex items-center gap-2"><svg className="h-4 w-4 text-[#6330d4]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.4" /></svg>{t("Thoughtful, private introductions")}</span>
                                <span className="inline-flex items-center gap-2"><svg className="h-4 w-4 text-[#6330d4]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5 17 5v4.1c0 4.1-2.9 6.8-7 8.4-4.1-1.6-7-4.3-7-8.4V5l7-2.5Z" stroke="currentColor" strokeWidth="1.4" /><path d="m7 9.8 2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>{t("Clearer information to decide")}</span>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-[570px] lg:ms-auto lg:me-0">
                            <div className="absolute -end-2 top-[12%] h-[73%] w-[76%] rounded-[36px] bg-[#e8def8] sm:-end-3" />
                            <div className="absolute -start-5 bottom-[8%] h-[72%] w-[60%] rounded-[32px] border border-[#ebe3f7] bg-[#f6f2fc] sm:-start-8" />
                            <div className="relative m-2 overflow-hidden rounded-[30px] bg-[#dcd1c7] shadow-[0_25px_80px_rgba(41,27,77,.18)] sm:m-4">
                                <img src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=90" alt={t("Bright independent café ready for a new owner")} className="h-[335px] w-full object-cover sm:h-[420px]" />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#171324]/50 via-transparent to-[#171324]/5" />
                                <div className="absolute start-5 top-5 flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3 py-2 text-[10px] font-semibold text-[#393348] shadow-md backdrop-blur sm:start-6 sm:top-6 sm:text-[11px]">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f1eaff] text-[#6330d4]">✦</span>{t("A new chapter, in reach")} </div>
                                <div className="absolute bottom-5 start-5 text-white sm:bottom-7 sm:start-7">
                                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-white/75">{t("Good things keep going")}</p>
                                    <p className="mt-1 text-[24px] font-semibold tracking-[-.04em] sm:text-[28px]">{t("The right business.")}<br />{t("The right next move.")}</p>
                                </div>
                            </div>
                            <div className="absolute -end-1 bottom-5 w-[210px] rounded-[18px] border border-white/70 bg-white/95 p-4 shadow-[0_14px_40px_rgba(37,25,65,.16)] backdrop-blur sm:-end-4 sm:bottom-9 sm:w-[228px]">
                                <div className="flex items-center justify-between">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-[#f0eaff] text-[#6330d4]">✦</div>
                                    <span className="rounded-full bg-[#eef8f1] px-2.5 py-1 text-[9px] font-semibold text-[#3a8658]">{t("Sample match")}</span>
                                </div>
                                <p className="mt-3 text-[11px] font-medium text-[#888395]">{t("Example buyer preferences")}</p>
                                <p className="mt-1 text-[13px] font-semibold text-[#272238]">{t("A neighborhood café in Austin")}</p>
                                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eeeaf5]"><div className="h-full w-[82%] rounded-full bg-[#7645df]" /></div>
                                <p className="mt-1.5 text-end text-[9px] font-semibold text-[#6839ce]">{t("82% example preference match")}</p>
                            </div>
                            <div className="absolute -start-1 top-[47%] hidden rounded-[14px] border border-white bg-white/95 px-3 py-2.5 shadow-lg sm:flex sm:items-center sm:gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f3effb] text-sm">☕</span>
                                <span><span className="block text-[9px] text-[#8b8597]">{t("A business with a future")}</span><span className="block text-[11px] font-semibold text-[#2d283e]">{t("From one owner to another")}</span></span>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-label={t("Marketplace search")} className="relative z-10 mx-auto -mt-3 max-w-[1110px] px-5 sm:px-8 xl:px-10">
                    <form onSubmit={submitSearch} className="grid gap-3 rounded-[20px] border border-[#e9e5f0] bg-white p-3 shadow-[0_18px_50px_rgba(35,24,62,.08)] sm:grid-cols-[1.2fr_.9fr_auto] sm:gap-0 sm:p-2">
                        <label className="flex min-h-[58px] items-center gap-3 px-3 sm:px-5">
                            <SearchIcon className="h-[19px] w-[19px] shrink-0 text-[#817b8d]" />
                            <span className="min-w-0 flex-1">
                                <span className="block text-[10px] font-semibold uppercase tracking-[.12em] text-[#827d8d]">{t("What are you looking for?")}</span>
                                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Business, category, or keyword")} className="mt-1 w-full border-0 bg-transparent p-0 text-[13px] text-[#272238] placeholder:text-[#aaa6b2] focus:ring-0" />
                            </span>
                        </label>
                        <label className="flex min-h-[58px] items-center gap-3 border-t border-[#eeeaf3] px-3 sm:border-s sm:border-t-0 sm:px-5">
                            <svg className="h-[19px] w-[19px] shrink-0 text-[#817b8d]" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.6" /></svg>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[10px] font-semibold uppercase tracking-[.12em] text-[#827d8d]">{t("Where")}</span>
                                <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t("City, state, or remote")} className="mt-1 w-full border-0 bg-transparent p-0 text-[13px] text-[#272238] placeholder:text-[#aaa6b2] focus:ring-0" />
                            </span>
                        </label>
                        <button type="submit" className="flex min-h-[53px] items-center justify-center gap-2 rounded-[14px] bg-[#6330d4] px-7 text-[13px] font-semibold text-white transition hover:bg-[#5424c3] sm:min-w-[150px]">{t("Search businesses")} <ArrowIcon /></button>
                    </form>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] text-[#858091] sm:gap-x-4">
                        <span className="font-medium">{t("Trending searches")}</span>
                        {['Coffee shops', 'Under $250k', 'Retail', 'Remote businesses'].map((term) => (
                            <button key={term} type="button" onClick={() => { setQuery(term === 'Under $250k' ? '' : term === 'Remote businesses' ? 'remote' : term === 'Coffee shops' ? 'coffee' : 'retail'); setMaxPrice(term === 'Under $250k' ? 250000 : null); document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' }); }} className="rounded-full border border-[#e8e4ee] bg-white px-3 py-1.5 font-medium text-[#5e586b] transition hover:border-[#cbb7ef] hover:text-[#6330d4]">{t(term)}</button>
                        ))}
                    </div>
                </section>

                <section id="opportunities" className="mx-auto max-w-[1280px] scroll-mt-10 px-5 pb-24 pt-[98px] sm:px-8 xl:px-10">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[.19em] text-[#7148bf]">{t("Find your next move")}</p>
                            <h2 className="mt-2 text-[32px] font-semibold tracking-[-.055em] text-[#1c192e] sm:text-[39px]">{t("Businesses with a next chapter.")}</h2>
                            <p className="mt-2 max-w-[570px] text-[13px] leading-6 text-[#797486]">{t("Explore opportunities shared by owners ready to pass what they’ve built into good hands.")}</p>
                        </div>
                        <button type="button" onClick={() => setShowSavedOnly(!showSavedOnly)} className={`inline-flex h-10 items-center justify-center gap-2 self-start rounded-full border px-4 text-xs font-semibold transition sm:self-auto ${showSavedOnly ? 'border-[#6330d4] bg-[#f2edfb] text-[#6330d4]' : 'border-[#e6e2ec] bg-white text-[#5d586b] hover:border-[#cbb7ef]'}`} aria-pressed={showSavedOnly}>
                            <HeartIcon filled={showSavedOnly} />{t("Saved")} <span className="text-[#8a8594]">{formatNumber(savedListings.length)}</span>
                        </button>
                    </div>
                    <div className="mt-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={t("Filter by category")}>
                        {['All opportunities', ...categories.map((category) => category.name)].map((category) => (
                            <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={`shrink-0 rounded-full px-4 py-2.5 text-[11px] font-semibold transition ${activeCategory === category ? 'bg-[#211b34] text-white' : 'border border-[#e8e5ed] bg-white text-[#676174] hover:border-[#cbb7ef] hover:text-[#6330d4]'}`}>{t(category)}</button>
                        ))}
                    </div>
                    <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[11px] text-[#858091]"><span className="font-semibold text-[#363145]">{t('{count} opportunities', { count: formatNumber(filteredListings.length) })}</span>{t("matching your search")}</p>
                            {maxPrice !== null && (
                                <span className="rounded-full bg-[#f2edfb] px-2.5 py-0.5 text-[10px] font-semibold text-[#6330d4]">{t('Under {amount}', { amount: formatCurrency(maxPrice, 'USD') })}
                                </span>
                            )}
                        </div>
                        <button type="button" onClick={() => { setQuery(''); setLocation(''); setActiveCategory('All opportunities'); setMaxPrice(null); setShowSavedOnly(false); }} className="text-[11px] font-semibold text-[#6f42c5] hover:text-[#4c20aa]">{t("Clear filters")}</button>
                    </div>
                    {filteredListings.length ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} saved={savedListings.includes(listing.id)} onSave={() => toggleSaved(listing)} />)}
                        </div>
                    ) : (
                        <div className="rounded-[20px] border border-dashed border-[#dcd5e9] bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f2edfb] text-[#6330d4]"><SearchIcon /></div>
                            <h3 className="mt-4 text-lg font-semibold text-[#272238]">{t("No businesses match those filters yet")}</h3>
                            <p className="mt-2 text-sm text-[#777286]">{t("Try a broader search or clear a filter to see more opportunities.")}</p>
                            <button type="button" onClick={() => { setQuery(''); setLocation(''); setActiveCategory('All opportunities'); setMaxPrice(null); setShowSavedOnly(false); }} className="mt-5 rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">{t("Show all opportunities")}</button>
                        </div>
                    )}
                    <div className="mt-8 flex justify-center"><Link href={route('businesses.index')} className="inline-flex h-11 items-center gap-2 rounded-full border border-[#ded9e8] bg-white px-5 text-xs font-semibold text-[#403a50] transition hover:border-[#c3aee9] hover:text-[#6330d4]">{t("Browse all opportunities")} <ArrowIcon /></Link></div>
                    {!listings.length && <p className="mt-4 text-center text-[10px] text-[#a09ba9]">{t("No businesses are published yet. New opportunities will appear here after review.")}</p>}
                </section>

                <section id="dealexit-ai" className="relative overflow-hidden bg-[#1d1730]">
                    <div className="pointer-events-none absolute -end-20 -top-48 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(116,67,207,.32)_0%,transparent_68%)]" />
                    <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-[76px] sm:px-8 sm:py-[94px] lg:grid-cols-[.95fr_1.05fr] xl:px-10">
                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 text-[10px] font-semibold text-[#d8c9f8]"><span className="text-[#b28aff]">✦</span>{t("AN ILLUSTRATIVE PREVIEW")}</div>
                            <h2 className="mt-5 max-w-[520px] text-[34px] font-semibold leading-[1.12] tracking-[-.055em] text-white sm:text-[43px]">{t("A clearer view of what comes next.")}</h2>
                            <p className="mt-4 max-w-[480px] text-[13px] leading-7 text-[#b9b2c8]">{t("DealExit helps buyers compare owner-shared information, keep deal steps organized, and prepare useful questions for due diligence.")}</p>
                            <a href="#how-it-works" className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-[#35264f] transition hover:bg-[#f3edff]">{t("See how DealExit works")} <ArrowIcon /></a>
                            <p className="mt-4 max-w-[450px] text-[10px] leading-5 text-[#938ba5]">{t("AI features are not available yet. This fictional example is a visual preview, not analysis of a live business or account.")}</p>
                        </div>
                        <div className="relative mx-auto w-full max-w-[560px]">
                            <div className="rounded-[23px] border border-white/10 bg-[#29223e] p-5 shadow-[0_24px_80px_rgba(0,0,0,.28)] sm:p-7">
                                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                                    <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#49366d] text-lg text-[#ccb5ff]">✦</span><span><span className="block text-xs font-semibold text-white">{t("Sample opportunity")}</span><span className="mt-1 block text-[10px] text-[#a8a0b9]">{t("Fictional cafe listing")}</span></span></div>
                                    <span className="rounded-full border border-[#89c49f]/25 bg-[#33654c]/25 px-2.5 py-1 text-[9px] font-semibold text-[#a9e2bb]">{t("Example only")}</span>
                                </div>
                                <div className="mt-5 grid grid-cols-3 gap-3">
                                    {[['Asking price', '$185k'], ['Monthly revenue', '$42k'], ['Years operating', '6 yrs']].map(([label, value]) => <div key={label} className="rounded-[13px] bg-white/[.055] p-3"><p className="text-[9px] text-[#a8a0b9]">{t(label)}</p><p className="mt-2 text-[14px] font-semibold text-white sm:text-[16px]">{t(value)}</p></div>)}
                                </div>
                                <div className="mt-4 rounded-[14px] border border-[#9f7ee0]/20 bg-[#62459c]/15 p-4">
                                    <div className="flex items-center gap-2 text-[10px] font-semibold text-[#d2baff]"><span>✦</span>{t("Questions worth exploring")}</div>
                                    <ul className="mt-3 grid gap-2.5 text-[10px] leading-4 text-[#d0c9dc] sm:grid-cols-2"><li className="flex gap-2"><span className="text-[#bd9aff]">↗</span>{t("Review the lease renewal timeline")}</li><li className="flex gap-2"><span className="text-[#bd9aff]">↗</span>{t("Ask how seasonal revenue varies")}</li><li className="flex gap-2"><span className="text-[#bd9aff]">↗</span>{t("Confirm which equipment is included")}</li><li className="flex gap-2"><span className="text-[#bd9aff]">↗</span>{t("Understand the seller’s transition plan")}</li></ul>
                                </div>
                                <p className="mt-4 text-[9px] leading-4 text-[#938ba5]">{t("Illustrative content only. Verify all business information independently.")}</p>
                            </div>
                            <div className="absolute -bottom-5 -start-4 flex items-center gap-2 rounded-[12px] border border-white/10 bg-[#342c49] px-3 py-2.5 shadow-xl sm:-start-8"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4b3970] text-sm text-[#c5a7ff]">✓</span><span className="text-[10px] font-medium text-white">{t("Your next question, made clearer.")}</span></div>
                        </div>
                    </div>
                </section>

                <section id="how-it-works" className="mx-auto max-w-[1280px] px-5 py-[86px] sm:px-8 sm:py-[100px] xl:px-10">
                    <div className="mx-auto max-w-[650px] text-center">
                        <p className="text-[10px] font-bold uppercase tracking-[.19em] text-[#7148bf]">{t("A thoughtful path forward")}</p>
                        <h2 className="mt-3 text-[32px] font-semibold tracking-[-.055em] text-[#1c192e] sm:text-[39px]">{t("From first look to next owner.")}</h2>
                        <p className="mt-3 text-[13px] leading-6 text-[#797486]">{t("A more organized way to discover, understand, and move forward with a business.")}</p>
                    </div>
                    <div className="mt-12 grid gap-4 md:grid-cols-3">
                        {[
                            { n: '01', icon: '⌕', title: 'Find the right fit', text: 'Search by industry, location, and budget. Save promising businesses and revisit them when you’re ready.' },
                            { n: '02', icon: '✦', title: 'Get the full picture', text: 'Review the details shared by owners, explore business insights, and start a private conversation.' },
                            { n: '03', icon: '↗', title: 'Move forward together', text: 'Share an offer, keep the discussion organized, and make a clear plan for what comes next.' },
                        ].map((step) => (
                            <article key={formatNumber(Number(step.n))} className="rounded-[20px] border border-[#ece9f1] bg-white p-6 sm:p-7">
                                <div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#f3effb] text-[19px] text-[#6330d4]">{step.icon}</span><span className="text-[11px] font-bold tracking-[.14em] text-[#bbb5c7]">{formatNumber(Number(step.n), { minimumIntegerDigits: 2 })}</span></div>
                                <h3 className="mt-5 text-[17px] font-semibold tracking-[-.025em] text-[#29253b]">{t(step.title)}</h3>
                                <p className="mt-2 text-[12px] leading-6 text-[#7b7687]">{t(step.text)}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="mx-auto max-w-[1280px] px-5 pb-[86px] sm:px-8 sm:pb-[100px] xl:px-10">
                    <div className="relative overflow-hidden rounded-[26px] bg-[#f1ecfa] px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
                        <div className="pointer-events-none absolute -end-10 -top-28 h-[370px] w-[370px] rounded-full border border-[#e2d7f4]" />
                        <div className="pointer-events-none absolute -end-2 -top-20 h-[300px] w-[300px] rounded-full border border-[#e2d7f4]" />
                        <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
                            <div className="max-w-[570px]">
                                <p className="text-[10px] font-bold uppercase tracking-[.19em] text-[#7148bf]">{t("For business owners")}</p>
                                <h2 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.05em] text-[#211b34] sm:text-[37px]">{t("What you built deserves a thoughtful next owner.")}</h2>
                                <p className="mt-3 text-[13px] leading-6 text-[#706980]">{t("Present your business with clarity, reach serious buyers, and stay in control of the conversation.")}</p>
                            </div>
                            {canRegister && <Link href={route('register')} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#6330d4] px-6 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(99,48,212,.2)] transition hover:-translate-y-0.5 hover:bg-[#5424c3]">{t("Start your listing")} <ArrowIcon /></Link>}
                        </div>
                    </div>
                </section>

                <footer className="border-t border-[#ece9f1] bg-white">
                    <div className="mx-auto flex max-w-[1280px] flex-col gap-7 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between xl:px-10">
                        <div><Brand /><p className="mt-3 text-[10px] text-[#888395]">{t("A better way to make your next move.")}</p></div>
                        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium text-[#777286]">
                            <a href="#opportunities" className="hover:text-[#6330d4]">{t("Explore opportunities")}</a>
                            <a href="#how-it-works" className="hover:text-[#6330d4]">{t("How it works")}</a>
                            {auth.user ? (
                                <Link href={route('dashboard')} className="hover:text-[#6330d4]">{t("My dashboard")}</Link>
                            ) : (
                                <>
                                    {canLogin && <Link href={route('login')} className="hover:text-[#6330d4]">{t("Log in")}</Link>}
                                    {canRegister && <Link href={route('register')} className="hover:text-[#6330d4]">{t("Create an account")}</Link>}
                                </>
                            )}
                        </div>
                        <p className="text-[10px] text-[#aaa5b2]">© {formatNumber(new Date().getFullYear())}{t("DealExit")}</p>
                    </div>
                </footer>
            </main>
        </>
    );
}
