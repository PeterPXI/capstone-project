import { t, formatNumber } from '@/lib/i18n';
import { Link, usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';

export default function BottomTabBar() {
    const page = usePage<PageProps>().props;
    const unreadCount = page.notifications?.unreadCount ?? 0;

    const tabs = [
        {
            label: 'Dashboard',
            href: route('dashboard'),
            active: route().current('dashboard'),
            icon: (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-4v-5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v5H5a1 1 0 0 1-1-1V10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
            ),
        },
        {
            label: 'Explore',
            href: route('businesses.index'),
            active: route().current('businesses.*'),
            icon: (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.6" />
                    <path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
            ),
        },
        {
            label: 'Messages',
            href: route('conversations.index'),
            active: route().current('conversations.*'),
            icon: (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-5 4V6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
            ),
        },
        {
            label: 'Deals',
            href: route('deals.index'),
            active: route().current('deals.*'),
            icon: (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 12.5 8.5 18 21 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ),
        },
        {
            label: 'Updates',
            href: route('notifications.index'),
            active: route().current('notifications.*'),
            badge: unreadCount,
            icon: (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M13.73 21a2 2 0 0 1-3.46 0M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ),
        },
    ];

    return (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#eae7ef] bg-white/95 pb-safe backdrop-blur-lg md:hidden" aria-label={t("Quick navigation")}>
            <div className="flex items-center justify-around px-1 pt-1.5 pb-1.5">
                {tabs.map((tab) => (
                    <Link
                        key={tab.label}
                        href={tab.href}
                        aria-current={tab.active ? 'page' : undefined}
                        className={`relative flex min-w-0 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 transition ${
                            tab.active
                                ? 'text-[#6330d4]'
                                : 'text-[#888395] active:text-[#6330d4]'
                        }`}
                    >
                        <span className="relative">
                            {tab.icon}
                            {tab.badge !== undefined && tab.badge > 0 && (
                                <span className="absolute -end-1.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6330d4] px-1 text-[9px] font-bold text-white">
                                    {tab.badge > 9 ? `${formatNumber(9)}+` : formatNumber(tab.badge)}
                                </span>
                            )}
                        </span>
                        <span className="text-[10px] font-medium">{t(tab.label)}</span>
                        {tab.active && (
                            <span className="absolute -top-1.5 h-0.5 w-6 rounded-full bg-[#6330d4]" />
                        )}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
