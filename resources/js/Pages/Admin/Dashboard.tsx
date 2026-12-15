import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type Stats = { users: number; listings: number; pendingListings: number; openReports: number; deals: number; categories: number };
type Activity = { action: string; actor: string; subject: string; occurredAt: string | null };
type Analytics = { labels: string[]; series: Record<string, number[]> };

const tools = [
    ['Review listings', 'admin.listings.index', 'Approve or request changes before a listing is public.'],
    ['Reports', 'admin.reports.index', 'Review user reports and record resolutions.'],
    ['Users', 'admin.users.index', 'Review account types and seller verification status.'],
    ['Categories', 'admin.categories.index', 'Add and manage marketplace categories.'],
    ['Offers and deals', 'admin.transactions.index', 'Monitor negotiation and transaction status.'],
] as const;
const colors: Record<string, string> = { Accounts: '#6330d4', Listings: '#13a88a', Offers: '#f2a93b', Deals: '#ea6578' };

export default function AdminDashboard({ stats, activity, analytics }: { stats: Stats; activity: Activity[]; analytics: Analytics }) {
    const cards = [
        ['Accounts', stats.users],
        ['Business listings', stats.listings],
        ['Waiting for review', stats.pendingListings],
        ['Open reports', stats.openReports],
        ['Deals', stats.deals],
        ['Categories', stats.categories],
    ] as const;
    const chartMax = Math.max(1, ...Object.values(analytics.series).flat());

    return (
        <AuthenticatedLayout>
            <Head title="Administration" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8">
                <div className="mx-auto max-w-6xl">
                    <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">DealExit operations</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Administration</h1>
                    <p className="mt-2 text-sm text-[#777286]">Review marketplace activity and manage its core records.</p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {cards.map(([label, value]) => <article key={label} className="rounded-2xl border border-[#eae7ef] bg-white p-5"><p className="text-xs font-semibold text-[#888395]">{label}</p><p className="mt-2 text-3xl font-bold text-[#211b34]">{value.toLocaleString()}</p></article>)}
                    </div>

                    <section className="mt-6 rounded-2xl border border-[#eae7ef] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div><h2 className="text-lg font-semibold text-[#272238]">Marketplace activity</h2><p className="mt-1 text-xs text-[#888395]">New accounts, listings, offers, and deals over the past 14 days.</p></div>
                            <div className="flex flex-wrap gap-3">{Object.entries(colors).map(([name, color]) => <span key={name} className="inline-flex items-center gap-1.5 text-[10px] text-[#777286]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{name}</span>)}</div>
                        </div>
                        <div role="img" aria-label="Daily counts of accounts, listings, offers, and deals for the last 14 days" className="mt-5 grid h-44 grid-cols-[repeat(14,minmax(0,1fr))] items-end gap-1">
                            {analytics.labels.map((label, index) => {
                                const title = `${label}: ${Object.entries(analytics.series).map(([name, values]) => `${name} ${values[index] ?? 0}`).join(', ')}`;
                                return <div key={`${label}-${index}`} title={title} className="flex h-full items-end justify-center gap-0.5">
                                    {Object.entries(analytics.series).map(([name, values]) => <span key={name} className="w-1/5 min-w-[2px] rounded-t-sm" style={{ height: `${Math.max(values[index] ? 4 : 0, ((values[index] ?? 0) / chartMax) * 100)}%`, backgroundColor: colors[name] ?? '#888395' }} />)}
                                </div>;
                            })}
                        </div>
                        <div className="mt-2 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 text-center text-[9px] text-[#9993a4]">{analytics.labels.map((label, index) => <span key={`${label}-${index}`}>{index % 2 === 0 ? label : ''}</span>)}</div>
                    </section>

                    <div className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
                        <section className="rounded-2xl border border-[#eae7ef] bg-white p-5"><h2 className="text-lg font-semibold text-[#272238]">Admin tools</h2><div className="mt-3 divide-y divide-[#f0edf4]">{tools.map(([label, routeName, description]) => <Link key={routeName} href={route(routeName)} className="flex items-center justify-between gap-4 py-4"><div><p className="text-sm font-semibold text-[#302b41]">{label}</p><p className="mt-1 text-xs leading-5 text-[#777286]">{description}</p></div><span className="text-[#6330d4]" aria-hidden="true">→</span></Link>)}</div></section>
                        <section className="rounded-2xl border border-[#eae7ef] bg-white p-5"><h2 className="text-lg font-semibold text-[#272238]">Recent admin activity</h2>{activity.length ? <ol className="mt-3 divide-y divide-[#f0edf4]">{activity.map((item, index) => <li key={`${item.action}-${item.occurredAt}-${index}`} className="py-3"><p className="text-sm font-semibold text-[#302b41]">{item.action.replaceAll('_', ' ')}</p><p className="mt-1 text-xs text-[#777286]">{item.actor} · {item.subject}{item.occurredAt ? ` · ${item.occurredAt}` : ''}</p></li>)}</ol> : <p className="mt-3 text-sm text-[#888395]">No administrative actions have been recorded yet.</p>}</section>
                    </div>
                </div>
            </main>
        </AuthenticatedLayout>
    );
}
