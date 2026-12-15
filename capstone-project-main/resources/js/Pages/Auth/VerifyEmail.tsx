import { t } from '@/lib/i18n';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status, errors: pageErrors }: { status?: string; errors?: { email?: string } }) {
    const { post, processing, errors } = useForm<{ email?: string }>({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title={t("Email Verification")} />

            <div className="mb-4 text-sm text-gray-600">{t("Verify your email address to finish setting up your account. Use the link in your email, or request another verification email below.")} </div>

            {status === 'verification-link-sent' && (
                <div role="status" className="mb-4 text-sm font-medium text-green-600">{t("A new verification link has been sent to the email address you provided during registration.")} </div>
            )}

            <InputError message={errors.email ?? pageErrors?.email} className="mb-4" role="alert" />

            <form onSubmit={submit}>
                <div className="mt-4 flex items-center justify-between">
                    <PrimaryButton loading={processing}>{t("Resend Verification Email")} </PrimaryButton>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >{t("Log Out")} </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
