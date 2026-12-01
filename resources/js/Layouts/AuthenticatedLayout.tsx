import ApplicationLogo from '@/Components/ApplicationLogo';
import Sidebar from '@/Components/Sidebar';
import BottomTabBar from '@/Components/BottomTabBar';
import MobileDrawer from '@/Components/MobileDrawer';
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
        <div className="min-h-screen bg-[#fcfbfe]">
            {/* Desktop Sidebar */}
            <Sidebar />

            {/* Mobile Drawer */}
            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

            {/* Main content area */}
            <div className="flex min-h-screen flex-col md:pl-[260px]">
                {/* Mobile top header */}
                <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between border-b border-[#eae7ef] bg-white/95 px-4 backdrop-blur-lg md:hidden">
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] transition active:bg-[#f5f3f8]"
                        aria-label="Open navigation menu"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        </svg>
                    </button>

                    <Link href="/">
                        <ApplicationLogo className="h-auto w-28" />
                    </Link>

                    <Link
                        href={route('notifications.index')}
                        className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] transition active:bg-[#f5f3f8]"
                        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M13.73 21a2 2 0 0 1-3.46 0M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {unreadCount > 0 && (
                            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6330d4] px-1 text-[9px] font-bold text-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </Link>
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
                <main className="flex-1 pb-20 md:pb-0">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Tab Bar */}
            <BottomTabBar />
        </div>
    );
}
