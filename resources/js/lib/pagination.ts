import { formatNumber, t } from '@/lib/i18n';

function decodeLabel(label: string): string {
    return label
        .replaceAll('&laquo;', '«')
        .replaceAll('&raquo;', '»')
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#039;', "'")
        .trim();
}

export function paginationLabel(label: string): string {
    const readableLabel = decodeLabel(label);
    if (/Previous|السابق/.test(readableLabel)) return t('Previous');
    if (/Next|التالي/.test(readableLabel)) return t('Next');
    return /^\d+$/.test(readableLabel) ? formatNumber(Number(readableLabel)) : readableLabel;
}

export function paginationAriaLabel(label: string): string {
    const readableLabel = decodeLabel(label);

    if (/Previous|السابق/.test(readableLabel)) return t('Go to previous page');
    if (/Next|التالي/.test(readableLabel)) return t('Go to next page');

    return t('Go to page {page}', { page: paginationLabel(label) });
}
