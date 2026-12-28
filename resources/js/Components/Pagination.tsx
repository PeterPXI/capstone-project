import { t } from '@/lib/i18n';
import { router } from '@inertiajs/react';
import { paginationAriaLabel, paginationLabel } from '@/lib/pagination';

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export default function Pagination({
    links,
    className = 'mt-7',
    preserveScroll = true,
}: {
    links: PaginationLink[];
    className?: string;
    preserveScroll?: boolean;
}) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label={t("Pagination")} className={`flex flex-wrap justify-center gap-2 ${className}`}>
            {links.map((link, index) => (
                <button
                    key={`${index}-${link.label}`}
                    type="button"
                    aria-label={paginationAriaLabel(link.label)}
                    aria-current={link.active ? 'page' : undefined}
                    disabled={!link.url}
                    onClick={() => link.url && router.visit(link.url, { preserveScroll })}
                    className={`min-w-9 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        link.active
                            ? 'border-[#6330d4] bg-[#6330d4] text-white'
                            : 'border-[#e5e1eb] bg-white text-[#5e586b] hover:border-[#cbb7ef] hover:text-[#6330d4]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                    {paginationLabel(link.label)}
                </button>
            ))}
        </nav>
    );
}
