import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type DealData = { id: number; slug: string; title: string; city: string; amount: number; currencyCode: string; status: string; isBuyer: boolean; otherParty: string; events: { status: string; summary: string; actor: string; occurredAt: string }[] };
const stages = ['in_progress', 'due_diligence', 'agreement', 'closing', 'completed'];
const label: Record<string, string> = { in_progress: 'Deal opened', due_diligence: 'Due diligence', agreement: 'Agreement', closing: 'Closing', completed: 'Completed', cancelled: 'Cancelled' };
function money(amount: number, currencyCode: string) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode, maximumFractionDigits: 0 }).format(amount); } catch { return `${currencyCode} ${amount.toLocaleString()}`; } }

export default function DealShow({ deal }: { deal: DealData }) {
    const currentIndex = stages.indexOf(deal.status);
    const nextStatus = currentIndex >= 0 ? stages[currentIndex + 1] : undefined;
    const update = (status: string) => router.patch(route('deals.status', deal.id), { status }, { preserveScroll: true });

    return (
        <AuthenticatedLayout>
            <Head title={`Deal · ${deal.title}`} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-5xl"><Link href={route('deals.index')} className="text-sm font-semibold text-[#6330d4]">← All deals</Link><div className="mt-5 grid gap-6 lg:grid-cols-[1fr_.8fr]">
                <section className="rounded-2xl border border-[#eae7ef] bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Shared deal</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#211b34]">{deal.title}</h1><p className="mt-1 text-sm text-[#777286]">{deal.city} · Working with {deal.otherParty}</p><p className="mt-5 text-3xl font-bold text-[#211b34]">{money(deal.amount, deal.currencyCode)}</p><p className="mt-1 text-xs text-[#888395]">Agreed offer amount</p>
                    <div className="mt-7"><h2 className="text-base font-semibold text-[#272238]">Deal progress</h2><ol className="mt-4 space-y-4">{deal.events.map((event, index) => <li key={`${event.occurredAt}-${index}`} className="flex gap-3"><span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f2edfb] text-[10px] font-bold text-[#6330d4]">{index + 1}</span><div><p className="text-sm font-semibold text-[#302b41]">{label[event.status] ?? event.status.replaceAll('_', ' ')}</p><p className="mt-1 text-xs leading-5 text-[#777286]">{event.summary}</p><p className="mt-1 text-[10px] text-[#9993a4]">{event.actor} · {event.occurredAt}</p></div></li>)}</ol></div>
                </section>
                <aside className="h-fit rounded-2xl border border-[#eae7ef] bg-white p-6"><h2 className="text-base font-semibold text-[#272238]">Next steps</h2><p className="mt-2 text-sm leading-6 text-[#777286]">Both parties can keep this timeline current as the transaction advances.</p>{nextStatus && <button type="button" onClick={() => update(nextStatus)} className="mt-5 w-full rounded-full bg-[#6330d4] px-5 py-3 text-sm font-semibold text-white">Mark {label[nextStatus]} started</button>}{deal.status !== 'completed' && deal.status !== 'cancelled' && <button type="button" onClick={() => { if (window.confirm('Cancel this deal and pause the listing?')) update('cancelled'); }} className="mt-3 w-full rounded-full border border-[#f2d7d7] px-5 py-3 text-sm font-semibold text-red-700">Cancel deal</button>}<Link href={route('deals.workspace', deal.id)} className="mt-5 block rounded-full bg-[#f2edfb] px-4 py-3 text-center text-sm font-semibold text-[#6330d4]">Open shared tasks and documents</Link><p className="mt-5 text-[11px] leading-5 text-[#938da0]">DealExit tracks progress and shared updates. Parties should use qualified legal, tax, and financial professionals for transaction documents and advice.</p><Link href={route('conversations.index')} className="mt-5 block text-center text-xs font-semibold text-[#6330d4]">Open messages</Link></aside>
            </div></div></main>
        </AuthenticatedLayout>
    );
}
