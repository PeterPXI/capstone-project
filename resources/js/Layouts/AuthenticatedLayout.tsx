import { t, formatNumber } from '@/lib/i18n';
import ApplicationLogo from '@/Components/ApplicationLogo';
import FlashBanner from '@/Components/FlashBanner';
import Sidebar from '@/Components/Sidebar';
import BottomTabBar from '@/Components/BottomTabBar';
import MobileDrawer from '@/Components/MobileDrawer';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { Link, usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';
import { PropsWithChildren, ReactNode, useState } from 'react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const page = usePage<PageProps>().props;
    const user = page.auth.user;
    const unreadCount = page.notifications?.unreadCount ?? 0;

    const [drawerOpen, setDrawerOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#f7f8fc]">
            <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:p-3">{t("Skip to content")}</a>
            {/* Desktop Sidebar */}
            <Sidebar />

            {/* Mobile Drawer */}
            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

            {/* Main content area */}
            <div className="flex min-h-screen min-w-0 flex-col md:ps-[260px]">
                {/* Mobile top header */}
                <header className="sticky top-0 z-20 flex h-[70px] shrink-0 items-center justify-between border-b border-[#eae7ef] bg-white/95 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] transition active:bg-[#f5f3f8] md:hidden"
                        aria-label={t("Open navigation menu")}
                        aria-expanded={drawerOpen}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        </svg>
                    </button>

                    <Link href={route('dashboard')} className="md:hidden" aria-label={t("Your dashboard")}>
                        <ApplicationLogo className="h-auto w-28" />
                    </Link>

                    <div className="hidden md:block"><p className="text-sm font-semibold text-[#211b34]">{t('Your workspace')}</p><p className="text-xs text-[#777286]">{t(user.is_seller && user.is_buyer ? 'Buyer & seller account' : user.is_seller ? 'Seller account' : 'Buyer account')}</p></div>

                    <div className="flex items-center gap-3">
                    <div className="hidden md:block"><LanguageSwitcher compact /></div>
                    <Link
                        href={route('notifications.index')}
                        className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] transition active:bg-[#f5f3f8]"
                        aria-label={unreadCount > 0 ? t('Notifications ({count} unread)', { count: formatNumber(unreadCount) }) : t('Notifications')}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M13.73 21a2 2 0 0 1-3.46 0M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {unreadCount > 0 && (
                            <span className="absolute end-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6330d4] px-1 text-[9px] font-bold text-white">
                                {unreadCount > 9 ? `${formatNumber(9)}+` : formatNumber(unreadCount)}
                            </span>
                        )}
                    </Link>
                    <Link href={route('profile.edit')} className="hidden items-center gap-2 border-s border-[#eae7ef] ps-4 md:flex"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2edfb] text-sm font-bold text-[#6330d4]">{user.name.charAt(0).toUpperCase()}</span><span className="max-w-36 truncate text-sm font-semibold text-[#433d52]">{user.name}</span></Link>
                    </div>
                </header>

                {/* Page header */}
                {header && (
                    <div className="border-b border-[#eae7ef] bg-white">
                        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </div>
                )}

                {/* Page content */}
                <div id="workspace-content" tabIndex={-1} className="min-w-0 flex-1 pb-24 outline-none md:pb-0">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 empty:hidden">
                        <FlashBanner />
                    </div>
                    {children}
                </div>
            </div>

            {/* Mobile Bottom Tab Bar */}
            <BottomTabBar />
        </div>
    );
}
