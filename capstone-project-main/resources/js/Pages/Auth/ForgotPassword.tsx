import { t } from '@/lib/i18n';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title={t("Forgot Password")} />

            <div className="mb-4 text-sm text-gray-600">{t("Enter your account email and we will send you a one-time code to sign in.")}</div>

            {status && (
                <div role="status" className="mb-4 text-sm font-medium text-green-600">
                    {t(status)}
                </div>
            )}

            <form onSubmit={submit}>
                <InputLabel htmlFor="email" value={t("Email")} />

                <TextInput
                    id="email"
                    type="email"
                    name="email"
                    value={data.email}
                    className="mt-1 block w-full"
                    autoComplete="email"
                    required
                    hasError={Boolean(errors.email)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    isFocused={true}
                    onChange={(e) => setData('email', e.target.value)}
                />

                <InputError id="email-error" message={errors.email} className="mt-2" role="alert" />

                <div className="mt-4 flex items-center justify-between gap-4">
                    <Link
                        href={route('login')}
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >{t("Back to login")}</Link>

                    <PrimaryButton loading={processing}>{t("Send sign-in code")}</PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
