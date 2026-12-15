import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import type { PageProps } from '@/types';

export default function MarketplaceLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<PageProps>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#fcfbfe]">
            <header className="sticky top-0 z-30 border-b border-[#ece9f1] bg-white/95 backdrop-blur-lg">
                <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 sm:h-[70px] sm:px-8">
                    <Link href="/" aria-label="DealExit home">
                        <ApplicationLogo className="h-auto w-28 sm:w-36" />
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden items-center gap-5 sm:flex" aria-label="Account and marketplace">
                        <Link href={route('businesses.index')} className="text-[13px] font-semibold text-[#5d586b] transition hover:text-[#6330d4]">
                            Explore businesses
                        </Link>
                        {auth.user ? (
                            <Link href={route('dashboard')} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5424c3]">
                                My dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="text-[13px] font-semibold text-[#5d586b] transition hover:text-[#6330d4]">
                                    Log in
                                </Link>
                                <Link href={route('register')} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5424c3]">
                                    Get started
                                </Link>
                            </>
                        )}
                    </nav>

                    {/* Mobile hamburger */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-[#5d586b] sm:hidden"
                        aria-label="Toggle menu"
                        aria-expanded={mobileMenuOpen}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d={mobileMenuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <nav className="border-t border-[#ece9f1] bg-white px-4 py-4 shadow-lg sm:hidden" aria-label="Mobile navigation">
                        <div className="flex flex-col gap-3">
                            <Link
                                href={route('businesses.index')}
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3 py-3 text-sm font-medium text-[#433d52] active:bg-[#f8f7fb]"
                            >
                                Explore businesses
                            </Link>
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-xl bg-[#6330d4] px-4 py-3 text-center text-sm font-semibold text-white"
                                >
                                    My dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-3 text-sm font-medium text-[#433d52] active:bg-[#f8f7fb]"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl bg-[#6330d4] px-4 py-3 text-center text-sm font-semibold text-white"
                                    >
                                        Get started
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>
                )}
            </header>
            {children}
        </div>
    );
}
