import { t, getLocale, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import Pagination, { type PaginationLink } from '@/Components/Pagination';

type UserItem = { id: number; name: string; email: string; isBuyer: boolean; isSeller: boolean; isAdmin: boolean; listingsCount: number; verificationStatus: string | null; verificationNotes: string | null; createdAt: string };

export default function AdminUsers({ users, links = [] }: { users: UserItem[]; links?: PaginationLink[] }) {
    const [rejectingUser, setRejectingUser] = useState<UserItem | null>(null);
    const [busyUserId, setBusyUserId] = useState<number | null>(null);
    const form = useForm({ status: 'rejected', notes: '' });

    const verify = (user: UserItem) => {
        router.patch(
            route('admin.users.verify', user.id),
            { status: 'verified' },
            {
                preserveScroll: true,
                onStart: () => setBusyUserId(user.id),
                onFinish: () => setBusyUserId(null),
            },
        );
    };

    const submitRejection = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!rejectingUser) return;
        form.transform((data) => ({
            status: 'rejected',
            notes: data.notes.trim() || t("Seller verification was not approved."),
        }));
        form.patch(route('admin.users.verify', rejectingUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                setRejectingUser(null);
                form.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title={t("Marketplace accounts")} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8">
                <div className="mx-auto max-w-6xl">
                    <Link href={route('admin.dashboard')} className="text-sm font-semibold text-[#6330d4]">{t("← Administration")}</Link>
                    <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#211b34]">{t("Marketplace accounts")}</h1>
                    <p className="mt-2 text-sm text-[#777286]">{t("Review account roles and set seller verification after an off-platform review.")}</p>
                    <div className="mt-6 overflow-hidden rounded-2xl border border-[#eae7ef] bg-white">
                        <div className="divide-y divide-[#f0edf4]">
                            {users.map((user) => (
                                <article key={user.id} className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-sm font-semibold text-[#302b41]">{user.name}</h2>
                                            {user.isAdmin && <span className="rounded-full bg-[#f2edfb] px-2 py-0.5 text-[10px] font-semibold text-[#6330d4]">{t("Admin")}</span>}
                                        </div>
                                        <p className="mt-1 text-xs text-[#777286]">{user.email} · {formatDate(user.createdAt)}</p>
                                        <p className="mt-1 text-xs text-[#888395]">
                                            {[user.isBuyer && t("Buyer"), user.isSeller && t("Seller")].filter(Boolean).join(' / ') || t("No marketplace role")} · {t("{count} listings", { count: formatNumber(user.listingsCount) })}{user.isSeller ? ` · ${t("Verification: {status}", { status: t(user.verificationStatus ?? "unverified") })}` : ''}
                                        </p>
                                        {user.verificationNotes && <p className="mt-1 text-xs text-[#777286]">{t("Admin note: {note}", { note: user.verificationNotes })}</p>}
                                    </div>
                                    {user.isSeller && (
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                disabled={user.verificationStatus === 'verified' || busyUserId === user.id}
                                                onClick={() => verify(user)}
                                                className="rounded-full bg-[#6330d4] px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-[#5424c3] disabled:opacity-40"
                                            >{t("Mark verified")}</button>
                                            <button
                                                type="button"
                                                disabled={user.verificationStatus === 'rejected' || busyUserId === user.id}
                                                onClick={() => {
                                                    form.setData('notes', user.verificationNotes ?? '');
                                                    form.clearErrors();
                                                    setRejectingUser(user);
                                                }}
                                                className="rounded-full border border-[#e4e0e9] px-3 py-2 text-[11px] font-semibold text-[#5d586b] transition hover:border-[#cbb7ef] hover:text-[#6330d4] disabled:opacity-40"
                                            >{t("Reject verification")}</button>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    </div>
                    <Pagination links={links} />
                </div>
            </main>
            <Modal show={Boolean(rejectingUser)} maxWidth="md" onClose={() => setRejectingUser(null)}>
                {rejectingUser && (
                    <form onSubmit={submitRejection} className="p-6">
                        <h2 className="text-lg font-semibold text-[#272238]">{t("Reject seller verification")}</h2>
                        <p className="mt-1 text-sm text-[#777286]">{t("Add an optional note for {name} ({email}).", { name: rejectingUser.name, email: rejectingUser.email })}</p>
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            maxLength={1000}
                            rows={4}
                            placeholder={t("Seller verification was not approved.")}
                            className="mt-4 block w-full rounded-xl border-[#e5e1eb] text-sm focus:border-[#6330d4] focus:ring-[#6330d4]"
                        />
                        {form.errors.notes && <p className="mt-1 text-xs text-red-600">{form.errors.notes}</p>}
                        <div className="mt-4 flex justify-end gap-2">
                            <button type="button" onClick={() => setRejectingUser(null)} className="rounded-full border border-[#e4e0e9] px-4 py-2 text-xs font-semibold text-[#5d586b]">{t("Cancel")}</button>
                            <button type="submit" disabled={form.processing} className="rounded-full bg-[#dc2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-50">{form.processing ? t("Saving…") : t("Reject verification")}</button>
                        </div>
                    </form>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
