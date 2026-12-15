import { t, getLocale, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type DealData = { id: number; slug: string; title: string; city: string; amount: number; currencyCode: string; status: string; isBuyer: boolean; otherParty: string; events: { status: string; summary: string; actor: string; occurredAt: string }[] };
const stages = ['in_progress', 'due_diligence', 'agreement', 'closing', 'completed'];
const label: Record<string, string> = {
    in_progress: t('Deal opened'),
    due_diligence: t('Due diligence'),
    agreement: t('Agreement'),
    closing: t('Closing'),
    completed: t('Completed'),
    cancelled: t('Cancelled'),
    task_created: t('Task added'),
    task_open: t('Task reopened'),
    task_in_progress: t('Task started'),
    task_completed: t('Task completed'),
    document_uploaded: t('Document uploaded'),
};
function money(amount: number, currencyCode: string) { try { return formatCurrency(amount, currencyCode); } catch { return `${currencyCode} ${formatNumber(amount)}`; } }

export default function DealShow({ deal }: { deal: DealData }) {
    const [updating, setUpdating] = useState(false);
    const currentIndex = stages.indexOf(deal.status);
    const nextStatus = currentIndex >= 0 ? stages[currentIndex + 1] : undefined;
    const update = (status: string) => {
        router.patch(
            route('deals.status', deal.id),
            { status },
            {
                preserveScroll: true,
                onStart: () => setUpdating(true),
                onFinish: () => setUpdating(false),
            },
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title={t("Deal · {title}", { title: deal.title })} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-5xl"><Link href={route('deals.index')} className="text-sm font-semibold text-[#6330d4]">{t("← All deals")}</Link><div className="mt-5 grid gap-6 lg:grid-cols-[1fr_.8fr]">
                <section className="rounded-2xl border border-[#eae7ef] bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{t("Shared deal")}</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#211b34]">{deal.title}</h1><p className="mt-1 text-sm text-[#777286]">{t("{city} · Working with {name}", { city: deal.city, name: deal.otherParty })}</p><p className="mt-5 text-3xl font-bold text-[#211b34]">{money(deal.amount, deal.currencyCode)}</p><p className="mt-1 text-xs text-[#888395]">{t("Agreed offer amount")}</p>
                    <div className="mt-7"><h2 className="text-base font-semibold text-[#272238]">{t("Deal progress")}</h2><ol className="mt-4 space-y-4">{deal.events.map((event, index) => <li key={`${formatDate(event.occurredAt)}-${index}`} className="flex gap-3"><span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f2edfb] text-[10px] font-bold text-[#6330d4]">{formatNumber(index + 1)}</span><div><p className="text-sm font-semibold text-[#302b41]">{label[event.status] ?? event.status.replaceAll('_', ' ')}</p><p className="mt-1 text-xs leading-5 text-[#777286]">{event.summary}</p><p className="mt-1 text-[10px] text-[#9993a4]">{event.actor} · {formatDate(event.occurredAt)}</p></div></li>)}</ol></div>
                </section>
                <aside className="h-fit rounded-2xl border border-[#eae7ef] bg-white p-6"><h2 className="text-base font-semibold text-[#272238]">{t("Next steps")}</h2><p className="mt-2 text-sm leading-6 text-[#777286]">{t("Both parties can keep this timeline current as the transaction advances.")}</p>{nextStatus && <button type="button" disabled={updating} onClick={() => update(nextStatus)} className="mt-5 w-full rounded-full bg-[#6330d4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5424c3] disabled:opacity-50">{updating ? t("Updating…") : t("Mark {stage} started", { stage: label[nextStatus] })}</button>}{deal.status !== 'completed' && deal.status !== 'cancelled' && <button type="button" disabled={updating} onClick={() => { if (window.confirm(t("Cancel this deal and pause the listing?"))) update('cancelled'); }} className="mt-3 w-full rounded-full border border-[#f2d7d7] px-5 py-3 text-sm font-semibold text-red-700 disabled:opacity-50">{t("Cancel deal")}</button>}<Link href={route('deals.workspace', deal.id)} className="mt-5 block rounded-full bg-[#f2edfb] px-4 py-3 text-center text-sm font-semibold text-[#6330d4] transition hover:bg-[#e4d9f7]">{t("Open shared tasks and documents")}</Link><p className="mt-5 text-[11px] leading-5 text-[#938da0]">{t("DealExit tracks progress and shared updates. Parties should use qualified legal, tax, and financial professionals for transaction documents and advice.")}</p><Link href={route('conversations.index')} className="mt-5 block text-center text-xs font-semibold text-[#6330d4]">{t("Open messages")}</Link></aside>
            </div></div></main>
        </AuthenticatedLayout>
    );
}
