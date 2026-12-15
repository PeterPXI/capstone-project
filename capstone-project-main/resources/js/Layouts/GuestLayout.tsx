import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { t } from '@/lib/i18n';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-gradient-to-b from-[#fcfbfe] to-[#f5f2fa] px-4 pt-8 sm:justify-center sm:pt-0">
            <div className="mb-5"><LanguageSwitcher /></div>
            <div>
                <Link href="/" aria-label={t('DealExit home')}>
                    <ApplicationLogo className="h-auto w-40" />
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden rounded-2xl border border-[#eae7ef] bg-white px-6 py-6 shadow-[0_12px_40px_rgba(26,20,52,.06)] sm:max-w-md sm:rounded-2xl sm:px-8 sm:py-8">
                {children}
            </div>
        </div>
    );
}
