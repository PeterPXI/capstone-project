import { t } from '@/lib/i18n';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import type { PageProps } from '@/types';
import BuyerPreferencesForm from './BuyerPreferencesForm';
import SellerProfileForm from './SellerProfileForm';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
    buyerProfile,
    sellerProfile,
    categories,
    auth,
}: PageProps<{ mustVerifyEmail: boolean; status?: string; buyerProfile: { preferred_country_code: string | null; preferred_region: string | null; budget_currency_code: string | null; minimum_budget: string | number | null; maximum_budget: string | number | null; preferences: { category_slugs?: string[] } | null } | null; sellerProfile: { phone: string | null; company_name: string | null; website: string | null; verification_status: string } | null; categories: { name: string; slug: string }[] }>) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">{t("Profile")} </h2>
            }
        >
            <Head title={t("Profile")} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    {auth.user.is_buyer && <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8"><BuyerPreferencesForm profile={buyerProfile} categories={categories} /></div>}

                    {auth.user.is_seller && <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8"><SellerProfileForm profile={sellerProfile} /></div>}

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
