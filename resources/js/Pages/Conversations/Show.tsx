import { t, getLocale, formatNumber, formatDate, formatCurrency } from '@/lib/i18n';
import { FormEvent, useEffect, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type MessageRow = { id: number; senderId: number; senderName: string; body: string; createdAt: string; isMine: boolean };
type ConversationData = { id: number; listingSlug: string; listingTitle: string; city: string; otherParty: string; messages: MessageRow[] };

export default function ConversationShow({ conversation }: { conversation: ConversationData }) {
    const form = useForm({ body: '' });
    const bottom = useRef<HTMLDivElement>(null);
    useEffect(() => bottom.current?.scrollIntoView({ behavior: 'smooth' }), [conversation.messages.length]);
    const send = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('conversations.messages.store', conversation.id), { preserveScroll: true, onSuccess: () => form.reset('body') });
    };

    return (
        <AuthenticatedLayout>
            <Head title={t("Conversation · {title}", { title: conversation.listingTitle })} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-7 sm:px-8"><div className="mx-auto flex max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#eae7ef] bg-white shadow-sm"><header className="border-b border-[#efedf3] p-5"><Link href={route('conversations.index')} className="text-xs font-semibold text-[#6330d4]">{t("← Inbox")}</Link><h1 className="mt-3 text-lg font-semibold text-[#272238]">{conversation.listingTitle}</h1><p className="mt-1 text-xs text-[#777286]">{t("Conversation with {name} · {city}", { name: conversation.otherParty, city: conversation.city })}</p><Link href={route('businesses.show', conversation.listingSlug)} className="mt-2 inline-block text-xs font-semibold text-[#6330d4]">{t("View listing")}</Link></header>
                <section aria-label={t("Messages")} className="flex min-h-[380px] max-h-[60vh] flex-col gap-3 overflow-y-auto bg-[#faf9fc] p-5">{conversation.messages.length ? conversation.messages.map((message) => <article key={message.id} className={`max-w-[85%] rounded-2xl p-3.5 ${message.isMine ? 'self-end bg-[#6330d4] text-white' : 'self-start border border-[#ebe8f0] bg-white text-[#302b41]'}`}><p className="mb-1 text-[10px] font-semibold opacity-70">{message.senderName} · {formatDate(message.createdAt)}</p><p className="whitespace-pre-line text-sm leading-6">{message.body}</p></article>) : <p className="m-auto text-sm text-[#888395]">{t("No messages yet. Start the conversation with the seller.")}</p>}<div ref={bottom} /></section>
                <form onSubmit={send} className="border-t border-[#efedf3] p-4"><label className="sr-only" htmlFor="message-body">{t("Write a message")}</label><textarea id="message-body" value={form.data.body} onChange={(e) => form.setData('body', e.target.value)} maxLength={5000} rows={3} required placeholder={t("Write a message about this business…")} className="block w-full resize-y rounded-xl border-[#e5e1eb] text-sm" />{form.errors.body && <p className="mt-1 text-xs text-red-600">{form.errors.body}</p>}<div className="mt-3 flex justify-end"><button disabled={form.processing} className="rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{form.processing ? t("Sending…") : t("Send message")}</button></div></form>
            </div></main>
        </AuthenticatedLayout>
    );
}
