import { t, formatCurrency } from '@/lib/i18n';
import { Link } from '@inertiajs/react';

export type BusinessCardData = {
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
};

function money(value: number | null, currencyCode: string) {
    return formatCurrency(value, currencyCode, { maximumFractionDigits: 0 });
}

export default function BusinessListingCard({
    listing,
    saved,
    onSave,
}: {
    listing: BusinessCardData;
    saved: boolean;
    onSave?: () => void;
}) {
    return (
        <article className="overflow-hidden rounded-2xl border border-[#eae7ef] bg-white transition hover:-translate-y-1 hover:shadow-[0_16px_42px_rgba(26,20,52,.10)]">
            <Link href={route('businesses.show', listing.slug)} className="relative block h-52 overflow-hidden bg-[#f1edf8]">
                {listing.image ? <img src={listing.image} alt={listing.imageAlt} loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#f0eaff] to-[#e1d6f7] text-sm font-medium text-[#6a4c9d]">{t("Business opportunity")}</div>}
                <div className="absolute bottom-3 start-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#504760]">{t(listing.category)}</span>
                    {listing.isRemote && (
                        <span className="rounded-full bg-[#f2edfb]/95 px-2.5 py-1.5 text-[10px] font-semibold text-[#6330d4]">{t("Remote")}</span>
                    )}
                </div>
            </Link>
            <div className="p-5">
                <p className="text-[11px] text-[#777286]">{listing.city}{listing.region ? `, ${listing.region}` : ''}</p>
                <Link href={route('businesses.show', listing.slug)} className="mt-1 block truncate text-lg font-semibold tracking-tight text-[#211b34] hover:text-[#6330d4]">{listing.name}</Link>
                <div className="mt-4 flex items-end justify-between border-t border-[#f0eef4] pt-4">
                    <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#888395]">{t("Asking price")}</p><p className="mt-1 text-xl font-bold tracking-tight text-[#1b1930]">{money(listing.price, listing.currencyCode)}</p></div>
                    {onSave && <button type="button" onClick={onSave} aria-label={saved ? t("Remove from saved listings") : t("Save listing")} aria-pressed={saved} className={`flex h-10 w-10 items-center justify-center rounded-full border ${saved ? 'border-[#d7c9ef] bg-[#f2edfb] text-[#6330d4]' : 'border-[#e9e6ee] text-[#756f81] hover:text-[#6330d4]'}`}><svg className="h-5 w-5" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} aria-hidden="true"><path d="M20.8 8.8c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f8f7fb] p-3 text-xs"><div><p className="text-[10px] text-[#888395]">{t("Monthly revenue")}</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.revenue, listing.currencyCode)}</p></div><div className="border-s border-[#e9e6ef] ps-3"><p className="text-[10px] text-[#888395]">{t("Monthly profit")}</p><p className="mt-1 font-semibold text-[#302b41]">{money(listing.profit, listing.currencyCode)}</p></div></div>
            </div>
        </article>
    );
}
