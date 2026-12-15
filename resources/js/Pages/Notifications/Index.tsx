import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type NotificationRow = { id: string; activity: string; title: string; body: string; url: string; createdAt: string; readAt: string | null };

export default function NotificationsIndex({ notifications, links }: { notifications: NotificationRow[]; links: { url: string | null; label: string; active: boolean }[] }) {
    return (
        <AuthenticatedLayout>
            <Head title="Updates and notifications" />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8"><div className="mx-auto max-w-4xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Activity</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">Updates</h1><p className="mt-2 text-sm text-[#777286]">Important changes to offers, messages, and deals appear here.</p>
                {notifications.length ? <div className="mt-7 divide-y divide-[#efedf3] rounded-2xl border border-[#eae7ef] bg-white">{notifications.map((notification) => <Link key={notification.id} href={notification.url} className="block p-5 hover:bg-[#faf9fc]"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold text-[#272238]">{notification.title}</p><p className="mt-1 text-sm leading-6 text-[#777286]">{notification.body}</p><time className="mt-2 block text-[10px] text-[#9993a4]">{notification.createdAt}</time></div>{!notification.readAt && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#6330d4]" aria-label="Unread" />}</div></Link>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[#dcd5e9] bg-white p-12 text-center"><h2 className="text-lg font-semibold text-[#272238]">You’re all caught up</h2><p className="mt-2 text-sm text-[#777286]">New offer and message updates will show here.</p></div>}
                {links.length > 3 && <nav className="mt-7 flex justify-center gap-2">{links.map((link, index) => <button key={`${index}-${link.label}`} disabled={!link.url} onClick={() => link.url && router.visit(link.url)} className={`rounded-lg border px-3 py-2 text-xs ${link.active ? 'border-[#6330d4] bg-[#6330d4] text-white' : 'border-[#e5e1eb] bg-white text-[#5e586b]'}`} dangerouslySetInnerHTML={{ __html: link.label }} />)}</nav>}
            </div></main>
        </AuthenticatedLayout>
    );
}
