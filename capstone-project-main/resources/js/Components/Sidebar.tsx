import { t, formatNumber } from '@/lib/i18n';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import type { PageProps } from '@/types';
import type { ReactNode } from 'react';

function SidebarLink({ href, active, icon, children, badge }: { href: string; active: boolean; icon: ReactNode; children: ReactNode; badge?: number }) {
    return (
        <Link
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition duration-150 ${
                active
                    ? 'bg-[#f2edfb] text-[#6330d4]'
                    : 'text-[#5d586b] hover:bg-[#f8f7fb] hover:text-[#211b34]'
            }`}
        >
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-[#6330d4] text-white' : 'bg-[#f5f3f8] text-[#777286] group-hover:bg-[#eee9f5] group-hover:text-[#6330d4]'} transition`}>
                {icon}
            </span>
            <span className="flex-1 truncate">{children}</span>
            {badge !== undefined && badge > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#6330d4] px-1.5 text-[10px] font-bold text-white">
                    {badge > 99 ? `${formatNumber(99)}+` : formatNumber(badge)}
                </span>
            )}
        </Link>
    );
}

// SVG icon components
const icons = {
    dashboard: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="11" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="2" y="11" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/><rect x="11" y="11" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5"/></svg>,
    explore: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5"/><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    offers: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2v3m0 10v3M2 10h3m10 0h3M4.93 4.93l2.12 2.12m5.9 5.9 2.12 2.12m0-12.14-2.12 2.12m-5.9 5.9-2.12 2.12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    messages: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7l-4 3V6a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
    deals: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 10.5 7.5 15 17 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    updates: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M15.5 8.5A5.5 5.5 0 0 0 4.5 7M4.5 3v4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="10" cy="12" r="1.5" fill="currentColor"/></svg>,
    listings: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.5"/><path d="M7 8h6M7 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    admin: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5 17 5v4.1c0 4.1-2.9 6.8-7 8.4-4.1-1.6-7-4.3-7-8.4V5l7-2.5Z" stroke="currentColor" strokeWidth="1.5"/><path d="m7 9.8 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    profile: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5"/><path d="M3.5 17.5c0-3.59 2.91-6.5 6.5-6.5s6.5 2.91 6.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    logout: <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12 10H3m0 0 3-3m-3 3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 5V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
};

export { icons };

export default function Sidebar() {
    const page = usePage<PageProps>().props;
    const user = page.auth.user;
    const unreadCount = page.notifications?.unreadCount ?? 0;

    return (
        <aside className="hidden md:fixed md:inset-y-0 md:start-0 md:z-30 md:flex md:w-[260px] md:shrink-0 md:flex-col md:border-e md:border-[#eae7ef] md:bg-white">
            {/* Logo */}
            <div className="flex h-[70px] items-center px-5">
                <Link href={route('dashboard')} aria-label={t("Your dashboard")}>
                    <ApplicationLogo className="block h-auto w-32" />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label={t("Sidebar navigation")}>
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Main")}</p>
                <SidebarLink href={route('dashboard')} active={route().current('dashboard')} icon={icons.dashboard}>{t("Dashboard")}</SidebarLink>
                <SidebarLink href={route('businesses.index')} active={route().current('businesses.*')} icon={icons.explore}>{t("Explore businesses")}</SidebarLink>
                {user.is_buyer && (
                    <SidebarLink href={route('recommendations.index')} active={route().current('recommendations.*')} icon={icons.offers}>{t("Recommendations")}</SidebarLink>
                )}

                <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Workspace")}</p>
                <SidebarLink href={route('offers.index')} active={route().current('offers.*')} icon={icons.offers}>{t("Offers")}</SidebarLink>
                <SidebarLink href={route('conversations.index')} active={route().current('conversations.*')} icon={icons.messages}>{t("Messages")}</SidebarLink>
                <SidebarLink href={route('deals.index')} active={route().current('deals.*')} icon={icons.deals}>{t("Deals")}</SidebarLink>
                <SidebarLink href={route('notifications.index')} active={route().current('notifications.*')} icon={icons.updates} badge={unreadCount}>{t("Updates")}</SidebarLink>

                {user.is_seller && (
                    <>
                        <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Seller")}</p>
                        <SidebarLink href={route('seller.listings.index')} active={route().current('seller.listings.*')} icon={icons.listings}>{t("My listings")}</SidebarLink>
                    </>
                )}

                {user.is_admin && (
                    <>
                        <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Admin")}</p>
                        <SidebarLink href={route('admin.dashboard')} active={route().current('admin.*')} icon={icons.admin}>{t("Admin panel")}</SidebarLink>
                    </>
                )}
            </nav>

            {/* User card */}
            <div className="border-t border-[#eae7ef] p-3">
                <Link href={route('profile.edit')} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#f8f7fb]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6330d4] text-sm font-bold text-white">
                        {user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#211b34]">{user.name}</p>
                        <p className="truncate text-[11px] text-[#888395]">{user.email}</p>
                    </div>
                </Link>
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-[#777286] transition hover:bg-[#fef2f2] hover:text-red-600"
                >
                    {icons.logout}
                    {t('Log out')}
                </Link>
            </div>
        </aside>
    );
}
