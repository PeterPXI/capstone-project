import { t, formatNumber } from '@/lib/i18n';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { icons } from '@/Components/Sidebar';
import type { PageProps } from '@/types';

function DrawerLink({ href, active, icon, children, badge, onClick }: { href: string; active: boolean; icon: React.ReactNode; children: React.ReactNode; badge?: number; onClick: () => void }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[14px] font-medium transition ${
                active
                    ? 'bg-[#f2edfb] text-[#6330d4]'
                    : 'text-[#5d586b] active:bg-[#f8f7fb]'
            }`}
        >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-[#6330d4] text-white' : 'bg-[#f5f3f8] text-[#777286]'}`}>
                {icon}
            </span>
            <span className="flex-1">{children}</span>
            {badge !== undefined && badge > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#6330d4] px-1.5 text-[10px] font-bold text-white">
                    {badge > 99 ? `${formatNumber(99)}+` : formatNumber(badge)}
                </span>
            )}
        </Link>
    );
}

export default function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
    const page = usePage<PageProps>().props;
    const user = page.auth.user;
    const unreadCount = page.notifications?.unreadCount ?? 0;

    return (
        <Transition show={open}>
            <Dialog onClose={onClose} className="relative z-50 md:hidden">
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-[#1b1930]/50 backdrop-blur-sm" />
                </TransitionChild>

                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="ltr:-translate-x-full rtl:translate-x-full"
                    enterTo="translate-x-0"
                    leave="ease-in duration-200"
                    leaveFrom="translate-x-0"
                    leaveTo="ltr:-translate-x-full rtl:translate-x-full"
                >
                    <DialogPanel className="fixed inset-y-0 start-0 w-[280px] max-w-[90vw] overflow-y-auto bg-white shadow-2xl">
                        <DialogTitle className="sr-only">{t("Workspace navigation")}</DialogTitle>
                        {/* Header */}
                        <div className="flex h-[60px] items-center justify-between px-4">
                            <Link href={route('dashboard')} onClick={onClose}>
                                <ApplicationLogo className="h-auto w-28" />
                            </Link>
                            <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f3f8] text-[#777286]" aria-label={t("Close menu")}>
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                            </button>
                        </div>

                        {/* User info */}
                        <div className="mx-3 rounded-xl bg-[#f8f7fb] p-3">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6330d4] text-sm font-bold text-white">
                                    {user.name.charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#211b34]">{user.name}</p>
                                    <p className="truncate text-[11px] text-[#888395]">{user.email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <nav className="space-y-1 px-3 py-4" aria-label={t("Mobile navigation")}>
                            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Main")}</p>
                            <DrawerLink href={route('dashboard')} active={route().current('dashboard')} icon={icons.dashboard} onClick={onClose}>{t("Dashboard")}</DrawerLink>
                            <DrawerLink href={route('businesses.index')} active={route().current('businesses.*')} icon={icons.explore} onClick={onClose}>{t("Explore businesses")}</DrawerLink>
                            {user.is_buyer && (
                                <DrawerLink href={route('recommendations.index')} active={route().current('recommendations.*')} icon={icons.offers} onClick={onClose}>{t("Recommendations")}</DrawerLink>
                            )}

                            <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Workspace")}</p>
                            <DrawerLink href={route('offers.index')} active={route().current('offers.*')} icon={icons.offers} onClick={onClose}>{t("Offers")}</DrawerLink>
                            <DrawerLink href={route('conversations.index')} active={route().current('conversations.*')} icon={icons.messages} onClick={onClose}>{t("Messages")}</DrawerLink>
                            <DrawerLink href={route('deals.index')} active={route().current('deals.*')} icon={icons.deals} onClick={onClose}>{t("Deals")}</DrawerLink>
                            <DrawerLink href={route('notifications.index')} active={route().current('notifications.*')} icon={icons.updates} badge={unreadCount} onClick={onClose}>{t("Updates")}</DrawerLink>

                            {user.is_seller && (
                                <>
                                    <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Seller")}</p>
                                    <DrawerLink href={route('seller.listings.index')} active={route().current('seller.listings.*')} icon={icons.listings} onClick={onClose}>{t("My listings")}</DrawerLink>
                                </>
                            )}

                            {user.is_admin && (
                                <>
                                    <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#b0aabb]">{t("Admin")}</p>
                                    <DrawerLink href={route('admin.dashboard')} active={route().current('admin.*')} icon={icons.admin} onClick={onClose}>{t("Admin panel")}</DrawerLink>
                                </>
                            )}
                        </nav>

                        {/* Footer actions */}
                        <div className="border-t border-[#eae7ef] px-3 py-3">
                            <div className="mb-3 px-3"><LanguageSwitcher /></div>
                            <DrawerLink href={route('profile.edit')} active={route().current('profile.*')} icon={icons.profile} onClick={onClose}>{t("Profile")}</DrawerLink>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                onClick={onClose}
                                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[14px] font-medium text-[#777286] transition active:bg-[#fef2f2] active:text-red-600"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f5f3f8] text-[#777286]">{icons.logout}</span>
                                {t('Log out')}
                            </Link>
                        </div>
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}
