import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type DealRow = { id: number; slug: string; title: string; city: string; amount: number; currencyCode: string; status: string; otherParty: string; updatedAt: string };
function money(amount: number, currencyCode: string) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(amount); } catch { return `${currencyCode} ${amount.toLocaleString()}`; } }

export default function DealsIndex({ deals }: { deals: DealRow[] }) {
    return (
        <AuthenticatedLayout>
            <Head title="Deals and transactions" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-6xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Transaction workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Deals</h1><p className="mt-2 text-sm text-[#777286]">Follow the agreed transaction through due diligence, agreement, and closing.</p>
                {deals.length ? <div className="mt-7 grid gap-4">{deals.map((deal) => <Link key={deal.id} href={route('deals.show', deal.id)} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eae7ef] bg-white p-5 transition hover:border-[#d7c9ef] hover:shadow-sm"><div><p className="text-xs text-[#777286]">{deal.city} · With {deal.otherParty}</p><h2 className="mt-1 text-lg font-semibold text-[#272238]">{deal.title}</h2><p className="mt-1 text-sm font-semibold text-[#6330d4]">{money(deal.amount, deal.currencyCode)}</p></div><span className="rounded-full bg-[#f2edfb] px-3 py-1.5 text-xs font-semibold capitalize text-[#6330d4]">{deal.status.replaceAll('_', ' ')}</span></Link>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">No active deals</h2><p className="mt-2 text-sm text-[#777286]">An accepted offer will create a shared deal timeline here.</p><Link href={route('offers.index')} className="mt-5 inline-flex rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white">View offers</Link></div>}</div></main>
        </AuthenticatedLayout>
    );
}
