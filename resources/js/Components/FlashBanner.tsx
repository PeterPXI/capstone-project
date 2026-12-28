import { t } from '@/lib/i18n';
import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';

export default function FlashBanner({ className = '' }: { className?: string }) {
    const { flash } = usePage<PageProps>().props;
    const [dismissedKey, setDismissedKey] = useState<string | null>(null);

    const message = flash?.error ?? flash?.success ?? null;
    const isError = Boolean(flash?.error);
    const currentKey = message ? `${isError ? 'err' : 'ok'}:${message}` : null;

    useEffect(() => {
        setDismissedKey(null);
    }, [currentKey]);

    if (!message || currentKey === dismissedKey) {
        return null;
    }

    return (
        <div
            role={isError ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                isError
                    ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
                    : 'border-[#d7c9ef] bg-[#f2edfb] text-[#4c20aa]'
            } ${className}`}
        >
            <div className="flex items-center gap-2.5">
                <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isError ? 'bg-[#fee2e2] text-[#dc2626]' : 'bg-[#6330d4] text-white'
                    }`}
                    aria-hidden="true"
                >
                    {isError ? '!' : '✓'}
                </span>
                <p className="font-medium">{message}</p>
            </div>
            <button
                type="button"
                onClick={() => setDismissedKey(currentKey)}
                aria-label={t("Dismiss notification")}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-current/70 transition hover:bg-black/5 hover:text-current"
            >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="m6 6 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
            </button>
        </div>
    );
}
