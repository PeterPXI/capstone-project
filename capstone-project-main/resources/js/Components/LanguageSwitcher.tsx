import { useState } from 'react';
import { getLocale, saveLocale, t, type Locale } from '@/lib/i18n';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    const change = async (locale: Locale) => {
        setBusy(true);
        setError(false);
        try { await saveLocale(locale); }
        catch { setError(true); setBusy(false); }
    };
    return <div className="relative shrink-0" aria-busy={busy}>
        <label className={`flex items-center gap-1.5 rounded-xl border border-[#dcd5e9] bg-white text-[#433d52] ${compact ? 'px-2 py-1' : 'px-3 py-1.5'}`}>
            <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" /><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z" stroke="currentColor" strokeWidth="1.5" /></svg>
            <span className="sr-only">{t('Application language')}</span>
            <select value={getLocale()} onChange={(event) => change(event.target.value as Locale)} disabled={busy} className="max-w-28 border-0 bg-transparent py-1 ps-1 pe-7 text-xs font-semibold focus:ring-[#6330d4] disabled:opacity-50">
                <option value="ar" lang="ar">العربية</option><option value="en" lang="en">English</option>
            </select>
        </label>
        {error && <p role="alert" className="absolute end-0 top-full z-50 mt-2 w-56 rounded-xl bg-red-50 p-3 text-xs text-red-800">{t('Could not save language. Please try again.')}</p>}
    </div>;
}
