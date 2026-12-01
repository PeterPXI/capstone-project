import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

type Category = { id: number; name: string };
type ExistingImage = { url: string; alt: string | null };
type Listing = {
    id: number; slug: string; title: string; category_id: number; description: string; city: string;
    region: string | null; country_code: string; is_remote: boolean; asking_price: string;
    currency_code: string; monthly_revenue: string | null; monthly_expenses: string | null;
    business_age_years: number | null; reason_for_exit: string | null; assets_summary: string | null;
    status: string; images: ExistingImage[];
};

const currencies = ['USD', 'EGP', 'EUR', 'GBP', 'SAR', 'AED', 'CAD', 'AUD'];

export default function SellerListingForm({ listing, categories }: { listing: Listing | null; categories: Category[] }) {
    const form = useForm({
        title: listing?.title ?? '',
        category_id: listing?.category_id ? String(listing.category_id) : '',
        description: listing?.description ?? '',
        city: listing?.city ?? '',
        region: listing?.region ?? '',
        country_code: listing?.country_code ?? '',
        is_remote: listing?.is_remote ?? false,
        asking_price: listing?.asking_price ?? '',
        currency_code: listing?.currency_code ?? 'USD',
        monthly_revenue: listing?.monthly_revenue ?? '',
        monthly_expenses: listing?.monthly_expenses ?? '',
        business_age_years: listing?.business_age_years ? String(listing.business_age_years) : '',
        reason_for_exit: listing?.reason_for_exit ?? '',
        assets_summary: listing?.assets_summary ?? '',
        images: [] as File[],
    });

    const submit = (action: 'draft' | 'submit') => {
        const url = listing ? route('seller.listings.update', listing.slug) : route('seller.listings.store');
        form.transform((data) => ({ ...data, action }));
        if (listing) form.patch(url, { forceFormData: true });
        else form.post(url, { forceFormData: true });
    };

    return (
        <AuthenticatedLayout>
            <Head title={listing ? 'Edit business listing' : 'Create a business listing'} />
            <main className="min-h-screen bg-[#fcfbfe] px-5 py-9 sm:px-8">
                <div className="mx-auto max-w-4xl">
                    <Link href={route('seller.listings.index')} className="text-sm font-semibold text-[#6330d4]">← My listings</Link>
                    <div className="mt-6 rounded-2xl border border-[#eae7ef] bg-white p-6 shadow-sm sm:p-9">
                        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#7148bf]">Seller workspace</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#211b34]">{listing ? 'Update your business' : 'Tell buyers about your business'}</h1>
                        <p className="mt-2 text-sm leading-6 text-[#777286]">You can save a draft at any time. Submitted listings are reviewed before they appear in the marketplace.</p>
                        {listing?.status === 'rejected' && <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Your previous submission needs updates before it can be published.</div>}
                        <form onSubmit={(event) => { event.preventDefault(); submit('submit'); }} className="mt-8 space-y-6">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="text-sm font-semibold text-[#423d50] sm:col-span-2">Public listing title<input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} placeholder="Established neighborhood café with loyal customers" className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" maxLength={160} required /><p className="mt-1 text-xs font-normal text-[#898496]">Use a public description instead of private business names or customer details.</p>{form.errors.title && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.title}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Category<select value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" required><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{form.errors.category_id && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.category_id}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Country<select value={form.data.country_code} onChange={(e) => form.setData('country_code', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" required><option value="">Choose a country</option><option value="EG">Egypt</option><option value="SA">Saudi Arabia</option><option value="AE">United Arab Emirates</option><option value="US">United States</option><option value="GB">United Kingdom</option><option value="CA">Canada</option><option value="AU">Australia</option></select>{form.errors.country_code && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.country_code}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">City<input value={form.data.city} onChange={(e) => form.setData('city', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" required />{form.errors.city && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.city}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Region / governorate<input value={form.data.region} onChange={(e) => form.setData('region', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.region && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.region}</p>}</label>
                                <label className="flex items-center gap-2 text-sm font-medium text-[#514b60] sm:col-span-2"><input type="checkbox" checked={form.data.is_remote} onChange={(e) => form.setData('is_remote', e.target.checked)} className="rounded border-gray-300 text-[#6330d4] focus:ring-[#6330d4]" /> This business can be operated remotely</label>
                            </div>
                            <label className="block text-sm font-semibold text-[#423d50]">Business description<textarea value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} rows={6} minLength={40} maxLength={12000} placeholder="Describe the business, customers, operations, and what a new owner should know." className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" required /><p className="mt-1 text-xs font-normal text-[#898496]">At least 40 characters. Do not include personal contact details in this public field.</p>{form.errors.description && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.description}</p>}</label>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="text-sm font-semibold text-[#423d50]">Asking price<input type="number" min="0.01" step="0.01" value={form.data.asking_price} onChange={(e) => form.setData('asking_price', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" required />{form.errors.asking_price && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.asking_price}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Currency<select value={form.data.currency_code} onChange={(e) => form.setData('currency_code', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal">{currencies.map((currency) => <option key={currency}>{currency}</option>)}</select>{form.errors.currency_code && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.currency_code}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Average monthly revenue<input type="number" min="0" step="0.01" value={form.data.monthly_revenue} onChange={(e) => form.setData('monthly_revenue', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.monthly_revenue && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.monthly_revenue}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Average monthly expenses<input type="number" min="0" step="0.01" value={form.data.monthly_expenses} onChange={(e) => form.setData('monthly_expenses', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.monthly_expenses && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.monthly_expenses}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Years in operation<input type="number" min="0" max="150" value={form.data.business_age_years} onChange={(e) => form.setData('business_age_years', e.target.value)} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.business_age_years && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.business_age_years}</p>}</label>
                                <label className="text-sm font-semibold text-[#423d50]">Photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => form.setData('images', Array.from(e.target.files ?? []))} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-[#f2edfb] file:px-3 file:py-2 file:font-semibold file:text-[#6330d4]" />{listing?.images.length ? <span className="mt-1 block text-xs font-normal text-[#898496]">{listing.images.length} current photo(s); new photos are added after submission.</span> : null}{form.errors.images && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.images}</p>}</label>
                            </div>
                            <label className="block text-sm font-semibold text-[#423d50]">Reason for exit<textarea value={form.data.reason_for_exit} onChange={(e) => form.setData('reason_for_exit', e.target.value)} rows={3} maxLength={3000} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.reason_for_exit && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.reason_for_exit}</p>}</label>
                            <label className="block text-sm font-semibold text-[#423d50]">Included assets and equipment<textarea value={form.data.assets_summary} onChange={(e) => form.setData('assets_summary', e.target.value)} rows={3} maxLength={5000} className="mt-1.5 block w-full rounded-xl border-[#e5e1eb] font-normal" />{form.errors.assets_summary && <p className="mt-1 text-xs font-medium text-red-600">{form.errors.assets_summary}</p>}</label>
                            <div className="flex flex-wrap justify-between gap-3 border-t border-[#efedf3] pt-5"><Link href={route('seller.listings.index')} className="self-center text-sm font-semibold text-[#777286]">Cancel</Link><div className="flex flex-wrap gap-3"><button type="button" disabled={form.processing} onClick={() => submit('draft')} className="rounded-full border border-[#ded9e8] px-5 py-3 text-sm font-semibold text-[#433d52] disabled:opacity-50">Save draft</button><button type="submit" disabled={form.processing} className="rounded-full bg-[#6330d4] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">{form.processing ? 'Saving…' : listing ? 'Submit changes for review' : 'Submit for review'}</button></div></div>
                        </form>
                    </div>
                </div>
            </main>
        </AuthenticatedLayout>
    );
}
