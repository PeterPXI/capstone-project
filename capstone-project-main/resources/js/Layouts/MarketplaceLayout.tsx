import { t, formatNumber } from '@/lib/i18n';
import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import FlashBanner from '@/Components/FlashBanner';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import type { PageProps } from '@/types';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function MarketplaceLayout({ children }: PropsWithChildren) {
    const { auth, notifications } = usePage<PageProps>().props;
    const unreadCount = notifications?.unreadCount ?? 0;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (auth.user) {
        return <AuthenticatedLayout>{children}</AuthenticatedLayout>;
    }

    return (
        <div className="min-h-screen bg-[#fcfbfe]">
            <header className="sticky top-0 z-30 border-b border-[#ece9f1] bg-white/95 backdrop-blur-lg">
                <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 sm:h-[70px] sm:px-8">
                    <Link href="/" aria-label={t("DealExit home")}>
                        <ApplicationLogo className="h-auto w-28 sm:w-36" />
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden items-center gap-5 sm:flex" aria-label={t("Account and marketplace")}>
                        <LanguageSwitcher compact />
                        <Link
                            href={route('businesses.index')}
                            className={`text-[13px] font-semibold transition hover:text-[#6330d4] ${
                                route().current('businesses.*') ? 'text-[#6330d4]' : 'text-[#5d586b]'
                            }`}
                        >
                            {t("Explore businesses")}
                        </Link>
                        {auth.user ? (
                            <>
                                <Link
                                    href={route('notifications.index')}
                                    className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#eae7ef] text-[#5d586b] transition hover:border-[#d7c9ef] hover:text-[#6330d4]"
                                    aria-label={unreadCount > 0 ? t('Notifications ({count} unread)', { count: formatNumber(unreadCount) }) : t('Notifications')}
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M13.73 21a2 2 0 0 1-3.46 0M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    {unreadCount > 0 && (
                                        <span className="absolute -end-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6330d4] px-1 text-[9px] font-bold text-white">
                                            {unreadCount > 9 ? `${formatNumber(9)}+` : formatNumber(unreadCount)}
                                        </span>
                                    )}
                                </Link>
                                <Link href={route('dashboard')} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5424c3]">
                                    {t("My dashboard")}
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href={route('login')} className="text-[13px] font-semibold text-[#5d586b] transition hover:text-[#6330d4]">
                                    {t("Log in")}
                                </Link>
                                <Link href={route('register')} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5424c3]">
                                    {t("Get started")}
                                </Link>
                            </>
                        )}
                    </nav>

                    {/* Mobile hamburger */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] sm:hidden"
                        aria-label={t("Toggle menu")}
                        aria-expanded={mobileMenuOpen}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d={mobileMenuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <nav className="border-t border-[#ece9f1] bg-white px-4 py-4 shadow-lg sm:hidden" aria-label={t("Mobile navigation")}>
                        <div className="flex flex-col gap-3">
                            <div className="px-3 pb-2"><LanguageSwitcher /></div>
                            <Link
                                href={route('businesses.index')}
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3 py-3 text-sm font-medium text-[#433d52] active:bg-[#f8f7fb]"
                            >
                                {t("Explore businesses")}
                            </Link>
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-xl bg-[#6330d4] px-4 py-3 text-center text-sm font-semibold text-white"
                                >
                                    {t("My dashboard")}
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-3 text-sm font-medium text-[#433d52] active:bg-[#f8f7fb]"
                                    >
                                        {t("Log in")}
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl bg-[#6330d4] px-4 py-3 text-center text-sm font-semibold text-white"
                                    >
                                        {t("Get started")}
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>
                )}
            </header>
            <div className="mx-auto max-w-7xl px-5 pt-4 sm:px-8 empty:hidden">
                <FlashBanner />
            </div>
            {children}
        </div>
    );
}
