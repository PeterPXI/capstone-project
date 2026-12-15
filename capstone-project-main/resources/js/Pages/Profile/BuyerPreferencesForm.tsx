import { t } from '@/lib/i18n';
import { FormEvent } from 'react';
import { useForm } from '@inertiajs/react';

type Category = { name: string; slug: string };
type BuyerProfile = { preferred_country_code: string | null; preferred_region: string | null; budget_currency_code: string | null; minimum_budget: string | number | null; maximum_budget: string | number | null; preferences: { category_slugs?: string[] } | null } | null;

export default function BuyerPreferencesForm({ profile, categories }: { profile: BuyerProfile; categories: Category[] }) {
    const form = useForm({
        preferred_country_code: profile?.preferred_country_code ?? '',
        preferred_region: profile?.preferred_region ?? '',
        budget_currency_code: profile?.budget_currency_code ?? 'USD',
        minimum_budget: profile?.minimum_budget?.toString() ?? '',
        maximum_budget: profile?.maximum_budget?.toString() ?? '',
        category_slugs: profile?.preferences?.category_slugs ?? [],
    });
    const submit = (event: FormEvent) => { event.preventDefault(); form.patch(route('profile.buyer-preferences.update')); };
    const toggle = (slug: string) => form.setData('category_slugs', form.data.category_slugs.includes(slug) ? form.data.category_slugs.filter((item) => item !== slug) : [...form.data.category_slugs, slug]);

    return <form onSubmit={submit} className="max-w-xl"><h3 className="text-lg font-medium text-gray-900">{t("Buyer preferences")}</h3><p className="mt-1 text-sm text-gray-600">{t("Set your interests so DealExit can rank opportunities using clear, explainable criteria.")}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-gray-700">{t("Country code")}<input value={form.data.preferred_country_code} onChange={(event) => form.setData('preferred_country_code', event.target.value.toUpperCase())} maxLength={2} placeholder="EG" className="mt-1 block w-full rounded-md border-gray-300 text-sm" />{form.errors.preferred_country_code && <span className="text-xs text-red-600">{form.errors.preferred_country_code}</span>}</label><label className="text-sm font-medium text-gray-700">{t("City or region")}<input value={form.data.preferred_region} onChange={(event) => form.setData('preferred_region', event.target.value)} maxLength={120} className="mt-1 block w-full rounded-md border-gray-300 text-sm" /></label><label className="text-sm font-medium text-gray-700">{t("Budget currency")}<select value={form.data.budget_currency_code} onChange={(event) => form.setData('budget_currency_code', event.target.value)} className="mt-1 block w-full rounded-md border-gray-300 text-sm"><option value="USD">{t("USD")}</option><option value="EGP">{t("EGP")}</option><option value="EUR">{t("EUR")}</option><option value="GBP">{t("GBP")}</option><option value="SAR">{t("SAR")}</option><option value="AED">{t("AED")}</option></select></label><label className="text-sm font-medium text-gray-700">{t("Minimum budget")}<input type="number" min="0" value={form.data.minimum_budget} onChange={(event) => form.setData('minimum_budget', event.target.value)} className="mt-1 block w-full rounded-md border-gray-300 text-sm" />{form.errors.minimum_budget && <span className="text-xs text-red-600">{form.errors.minimum_budget}</span>}</label><label className="text-sm font-medium text-gray-700 sm:col-span-2">{t("Maximum budget")}<input type="number" min="0" value={form.data.maximum_budget} onChange={(event) => form.setData('maximum_budget', event.target.value)} className="mt-1 block w-full rounded-md border-gray-300 text-sm" />{form.errors.maximum_budget && <span className="text-xs text-red-600">{form.errors.maximum_budget}</span>}</label></div>
        <fieldset className="mt-5"><legend className="text-sm font-medium text-gray-700">{t("Business categories (up to 10)")}</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{categories.map((category) => <label key={category.slug} className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={form.data.category_slugs.includes(category.slug)} disabled={!form.data.category_slugs.includes(category.slug) && form.data.category_slugs.length >= 10} onChange={() => toggle(category.slug)} className="rounded border-gray-300 text-[#6330d4] focus:ring-[#6330d4]" />{t(category.name)}</label>)}</div>{form.errors.category_slugs && <p className="mt-1 text-xs text-red-600">{form.errors.category_slugs}</p>}</fieldset>
        <button disabled={form.processing} className="mt-5 rounded-full bg-[#6330d4] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{t("Save buyer preferences")}</button>
    </form>;
}
