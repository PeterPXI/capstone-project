import { t } from '@/lib/i18n';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyLoginOtp({ email, status }: { email: string; status?: string }) {
    const form = useForm({ otp: '' });
    const resendForm = useForm({ email });
    const busy = form.processing || resendForm.processing;

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        form.post(route('password.otp.verify'), {
            onError: () => form.reset('otp'),
        });
    };

    const resend: FormEventHandler = (event) => {
        event.preventDefault();

        resendForm.post(route('password.email'), {
            onSuccess: () => {
                form.reset('otp');
                form.clearErrors();
            },
        });
    };

    return (
        <GuestLayout>
            <Head title={t("Verify sign-in code")} />

            <p className="mb-2 text-sm text-gray-600">{t("Enter the 6-digit code sent to your email to sign in.")}</p>
            <p className="mb-4 text-sm font-medium text-gray-900"><bdi>{email}</bdi></p>

            {status && (
                <div role="status" className="mb-4 text-sm font-medium text-green-600">
                    {t(status)}
                </div>
            )}

            <form onSubmit={submit}>
                <InputLabel htmlFor="otp" value={t("Sign-in code")} />

                <TextInput
                    id="otp"
                    type="text"
                    name="otp"
                    dir="ltr"
                    value={form.data.otp}
                    className="mt-1 block w-full text-center text-xl tracking-[0.4em]"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    minLength={6}
                    maxLength={6}
                    required
                    isFocused
                    disabled={busy}
                    hasError={Boolean(form.errors.otp)}
                    aria-invalid={Boolean(form.errors.otp)}
                    aria-describedby="otp-help otp-error"
                    onChange={(event) => {
                        const digits = event.target.value
                            .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
                            .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
                            .replace(/\D/g, '');

                        form.setData('otp', digits);
                    }}
                />

                <p id="otp-help" className="mt-2 text-xs text-gray-500">{t("The code expires after 10 minutes and can only be used once.")}</p>
                <InputError id="otp-error" message={form.errors.otp} className="mt-2" role="alert" />

                <PrimaryButton className="mt-4 w-full" loading={form.processing} disabled={busy || form.data.otp.length !== 6}>
                    {t("Verify and sign in")}
                </PrimaryButton>
            </form>

            <form onSubmit={resend} className="mt-4">
                <InputError message={resendForm.errors.email} className="mb-2" role="alert" />

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                        type="submit"
                        disabled={busy}
                        className="rounded-md text-sm font-medium text-[#6330d4] underline hover:text-[#5424c3] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >{resendForm.processing ? t("Sending code…") : t("Resend code")}</button>

                    <Link
                        href={route('password.request')}
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >{t("Use another email")}</Link>
                </div>
            </form>
        </GuestLayout>
    );
}
