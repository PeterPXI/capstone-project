import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { useState, type PropsWithChildren } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { saveLocale, type Locale } from '@/lib/i18n';

export default function LanguageGate({ chosen, children }: PropsWithChildren<{ chosen: boolean }>) {
    const [busy, setBusy] = useState<Locale | null>(null);
    const [error, setError] = useState(false);
    const choose = async (locale: Locale) => {
        setBusy(locale);
        setError(false);
        try { await saveLocale(locale); }
        catch { setError(true); setBusy(null); }
    };
    return <>{children}<Dialog open={!chosen} onClose={() => {}} className="relative z-[100]">
        <div className="fixed inset-0 bg-[#171126]/70 backdrop-blur-md" />
        <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-5">
            <DialogPanel dir="ltr" className="w-full max-w-lg rounded-3xl border border-[#e9e2f3] bg-white p-6 text-center shadow-2xl sm:p-10">
                <ApplicationLogo className="mx-auto h-auto w-36" />
                <div aria-hidden="true" className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2edfb] text-2xl text-[#6330d4]">أ / A</div>
                <DialogTitle className="mt-5 text-2xl font-bold text-[#211b34]"><span lang="ar" dir="rtl" className="block">اختر لغة التطبيق</span><span lang="en" className="mt-2 block text-xl">Choose your language</span></DialogTitle>
                <p className="mt-4 text-sm leading-6 text-[#777286]"><span lang="ar" dir="rtl" className="block">يمكنك تغيير اللغة في أي وقت من القائمة.</span><span lang="en" className="block">You can change this anytime from the menu.</span></p>
                <div className="mt-7 grid grid-cols-2 gap-3">
                    <button type="button" lang="ar" dir="rtl" disabled={busy !== null} onClick={() => choose('ar')} className="rounded-2xl border-2 border-[#6330d4] bg-[#f5f0ff] px-4 py-5 font-bold text-[#6330d4] transition hover:bg-[#ebe0ff] disabled:opacity-50"><span className="block text-xl">العربية</span><span className="mt-1 block text-xs font-medium">{busy === 'ar' ? 'جارٍ الحفظ…' : 'ابدأ بالعربية'}</span></button>
                    <button type="button" lang="en" disabled={busy !== null} onClick={() => choose('en')} className="rounded-2xl border-2 border-[#e4dfeb] px-4 py-5 font-bold text-[#433d52] transition hover:border-[#6330d4] disabled:opacity-50"><span className="block text-xl">English</span><span className="mt-1 block text-xs font-medium">{busy === 'en' ? 'Saving…' : 'Continue in English'}</span></button>
                </div>
                {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">تعذر حفظ اللغة. حاول مرة أخرى.<br />Could not save language. Please try again.</p>}
            </DialogPanel>
        </div>
    </Dialog></>;
}
