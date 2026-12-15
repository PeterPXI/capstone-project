import { t, getLocale, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type Task = { id: number; title: string; description: string | null; status: string; dueAt: string | null; assignedTo: number | null; assignee: string | null; createdBy: string };
type DealDocument = { id: number; name: string; sizeBytes: number; mimeType: string | null; uploadedBy: string; createdAt: string; downloadUrl: string };
type DealData = { id: number; title: string; status: string; buyer: { id: number; name: string }; seller: { id: number; name: string }; tasks: Task[]; documents: DealDocument[] };

const terminal = ['completed', 'cancelled'];
const statusLabel: Record<string, string> = { open: t("Open"), in_progress: t("In progress"), completed: t("Completed") };
const humanSize = (bytes: number) => bytes < 1024 * 1024 ? t("{size} KB", { size: formatNumber(Math.max(1, Math.round(bytes / 1024))) }) : t("{size} MB", { size: formatNumber(bytes / 1024 / 1024, { maximumFractionDigits: 1 }) });

export default function DealWorkspace({ deal, currentUserId }: { deal: DealData; currentUserId: number }) {
    const taskForm = useForm({ title: '', description: '', due_at: '', assigned_to: '' });
    const documentForm = useForm<{ document: File | null }>({ document: null });
    const isReadOnly = terminal.includes(deal.status);
    const otherParty = currentUserId === deal.buyer.id ? deal.seller : deal.buyer;

    const submitTask = (event: FormEvent) => {
        event.preventDefault();
        taskForm.post(route('deals.tasks.store', deal.id), { preserveScroll: true, onSuccess: () => taskForm.reset() });
    };

    const submitDocument = (event: FormEvent) => {
        event.preventDefault();
        documentForm.post(route('deals.documents.store', deal.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => documentForm.reset(),
        });
    };

    const advanceTask = (task: Task) => {
        const next = task.status === 'open' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'open';
        router.patch(route('deals.tasks.update', [deal.id, task.id]), { status: next }, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout>
            <Head title={t("Workspace · {title}", { title: deal.title })} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8">
                <div className="mx-auto max-w-5xl">
                    <Link href={route('deals.show', deal.id)} className="text-sm font-semibold text-[#6330d4]">{t("← Deal overview")}</Link>
                    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">{t("Private shared workspace")}</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#211b34]">{deal.title}</h1><p className="mt-1 text-sm text-[#777286]">{t("Shared with {name}", { name: otherParty.name })}</p></div>
                        <span className="w-fit rounded-full bg-[#f2edfb] px-3 py-1 text-xs font-semibold capitalize text-[#6330d4]">{t(deal.status.replaceAll('_', ' '))}</span>
                    </div>

                    <div className="mt-7 grid gap-6 lg:grid-cols-2">
                        <section className="rounded-2xl border border-[#eae7ef] bg-white p-6">
                            <div className="flex items-center justify-between gap-4"><div><h2 className="text-lg font-semibold text-[#272238]">{t("Shared task list")}</h2><p className="mt-1 text-sm text-[#777286]">{t("Keep due diligence and closing steps in one place.")}</p></div><span className="rounded-full bg-[#f5f3f8] px-3 py-1 text-xs text-[#777286]">{formatNumber(deal.tasks.length)}</span></div>
                            <ul className="mt-5 divide-y divide-[#f0edf4]">
                                {deal.tasks.length === 0 ? <li className="py-5 text-sm text-[#888395]">{t("No tasks yet. Add the first shared step below.")}</li> : deal.tasks.map((task) => <li key={task.id} className="flex items-start gap-3 py-4">
                                    <button type="button" disabled={isReadOnly} onClick={() => advanceTask(task)} aria-label={t("Change status for {title}", { title: task.title })} className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] ${task.status === 'completed' ? 'border-[#6330d4] bg-[#6330d4] text-white' : 'border-[#cbc6d3] text-transparent'} disabled:cursor-default`}>
                                        {task.status === 'completed' ? '✓' : '·'}
                                    </button>
                                    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className={`text-sm font-semibold ${task.status === 'completed' ? 'text-[#938da0] line-through' : 'text-[#302b41]'}`}>{task.title}</p><span className="rounded-full bg-[#f5f3f8] px-2 py-0.5 text-[10px] font-medium text-[#777286]">{statusLabel[task.status] ?? task.status}</span></div>
                                        {task.description && <p className="mt-1 text-xs leading-5 text-[#777286]">{task.description}</p>}
                                        <p className="mt-1 text-[11px] text-[#9993a4]">{task.assignee ? t("Assigned to {name}", { name: task.assignee }) : t("Unassigned")}{task.dueAt ? ` · ${t("Due {date}", { date: formatDate(task.dueAt) })}` : ''} · {t("Added by {name}", { name: task.createdBy })}</p>
                                    </div>
                                </li>)}
                            </ul>
                            {!isReadOnly && <form onSubmit={submitTask} className="mt-4 space-y-3 border-t border-[#f0edf4] pt-5">
                                <label className="block text-xs font-semibold text-[#4c465b]">{t("Task title")}<input value={taskForm.data.title} onChange={(event) => taskForm.setData('title', event.target.value)} maxLength={160} required className="mt-1.5 w-full rounded-xl border-[#e5e1eb] text-sm focus:border-[#6330d4] focus:ring-[#6330d4]" /></label>
                                {taskForm.errors.title && <p className="text-xs text-red-600">{taskForm.errors.title}</p>}
                                <label className="block text-xs font-semibold text-[#4c465b]">{t("Details")}<textarea value={taskForm.data.description} onChange={(event) => taskForm.setData('description', event.target.value)} rows={2} maxLength={3000} className="mt-1.5 w-full rounded-xl border-[#e5e1eb] text-sm focus:border-[#6330d4] focus:ring-[#6330d4]" /></label>
                                <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-[#4c465b]">{t("Due date")}<input type="date" value={taskForm.data.due_at} onChange={(event) => taskForm.setData('due_at', event.target.value)} className="mt-1.5 w-full rounded-xl border-[#e5e1eb] text-sm focus:border-[#6330d4] focus:ring-[#6330d4]" /></label><label className="block text-xs font-semibold text-[#4c465b]">{t("Assign to")}<select value={taskForm.data.assigned_to} onChange={(event) => taskForm.setData('assigned_to', event.target.value)} className="mt-1.5 w-full rounded-xl border-[#e5e1eb] text-sm focus:border-[#6330d4] focus:ring-[#6330d4]"><option value="">{t("No assignee")}</option><option value={deal.buyer.id}>{deal.buyer.name}</option><option value={deal.seller.id}>{deal.seller.name}</option></select></label></div>
                                <button disabled={taskForm.processing} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{t("Add task")}</button>
                            </form>}
                        </section>

                        <section className="h-fit rounded-2xl border border-[#eae7ef] bg-white p-6">
                            <div><h2 className="text-lg font-semibold text-[#272238]">{t("Private documents")}</h2><p className="mt-1 text-sm leading-6 text-[#777286]">{t("Only the buyer and seller on this deal can access these files. Files are stored privately and downloads are logged.")}</p></div>
                            <ul className="mt-5 divide-y divide-[#f0edf4]">
                                {deal.documents.length === 0 ? <li className="py-5 text-sm text-[#888395]">{t("No shared documents yet.")}</li> : deal.documents.map((document) => <li key={document.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#302b41]">{document.name}</p><p className="mt-1 text-[11px] text-[#9993a4]">{humanSize(document.sizeBytes)} · {document.uploadedBy} · {formatDate(document.createdAt)}</p></div><a href={document.downloadUrl} className="shrink-0 rounded-full border border-[#e4deed] px-3 py-1.5 text-xs font-semibold text-[#6330d4]">{t("Download")}</a></li>)}
                            </ul>
                            {!isReadOnly && <form onSubmit={submitDocument} className="mt-4 border-t border-[#f0edf4] pt-5">
                                <label className="block text-xs font-semibold text-[#4c465b]">{t("Add a document")}<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png" onChange={(event) => documentForm.setData('document', event.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs text-[#777286] file:me-3 file:rounded-full file:border-0 file:bg-[#f2edfb] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#6330d4]" /></label>
                                <p className="mt-2 text-[11px] text-[#9993a4]">{t("PDF, Office, CSV, JPG or PNG · up to 20 MB")}</p>
                                {documentForm.errors.document && <p className="mt-2 text-xs text-red-600">{documentForm.errors.document}</p>}
                                <button disabled={documentForm.processing || !documentForm.data.document} className="mt-4 rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{t("Upload privately")}</button>
                            </form>}
                        </section>
                    </div>
                </div>
            </main>
        </AuthenticatedLayout>
    );
}
