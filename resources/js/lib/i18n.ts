import publicArabic from '@/locales/public-ar';
import marketplaceArabic from '@/locales/marketplace-ar';
import workspacesArabic from '@/locales/workspaces-ar';
import commonArabic from '@/locales/common-ar';

export type Locale = 'en' | 'ar';
const arabic: Record<string, string> = { ...publicArabic, ...marketplaceArabic, ...workspacesArabic, ...commonArabic };
const localeStorageKey = 'dealexit_locale';
let locale: Locale = typeof document !== 'undefined' && document.documentElement.lang === 'ar' ? 'ar' : 'en';

export function getLocale(): Locale { return locale; }
export function rememberLocale(value: Locale): void {
    try { window.sessionStorage.setItem(localeStorageKey, value); }
    catch { /* The server cookie still saves the choice when browser storage is disabled. */ }
}
export function hasLocaleChanged(): boolean {
    try {
        const saved = window.sessionStorage.getItem(localeStorageKey);
        return (saved === 'ar' || saved === 'en') && saved !== locale;
    } catch { return true; }
}
export function initializeLocale(value: Locale): void {
    locale = value === 'ar' ? 'ar' : 'en';
    if (typeof document !== 'undefined') {
        document.documentElement.lang = locale;
        document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    }
}
export function t(message: string, parameters: Record<string, string | number> = {}): string {
    const translated = locale === 'ar' ? (arabic[message] ?? message) : message;
    return translated.replace(/\{(\w+)\}/g, (match, key: string) => parameters[key] === undefined ? match : String(parameters[key]));
}
export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', options).format(value);
}
export function formatCurrency(value: number | null, currency: string, options: Intl.NumberFormatOptions = {}): string {
    if (value === null) return t('Not shared');
    try { return formatNumber(value, { style: 'currency', currency, maximumFractionDigits: 0, ...options }); }
    catch { return `${currency} ${formatNumber(value)}`; }
}
export function formatDate(value: string | Date, options: Intl.DateTimeFormatOptions = {}): string {
    // Calendar dates have no timezone; parsing them as UTC can move them back a day.
    const date = typeof value === 'string'
        ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value.replace(' ', 'T'))
        : value;
    return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', options).format(date);
}
export async function saveLocale(value: Locale): Promise<void> {
    await window.axios.post(route('language.update'), { locale: value });
    rememberLocale(value);
    window.location.reload();
}
