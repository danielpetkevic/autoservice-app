import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { ShieldCheck, UserRound, Wrench } from 'lucide-react';
import FormField from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login as demoLogin } from '@/routes/demo';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import PasskeyVerify from '@/components/passkey-verify';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';

type Props = {
    status?: string;
    canResetPassword: boolean;
    demoMode: boolean;
};

const demoRoles = [
    {
        role: 'admin',
        label: 'auth.demo_administrator',
        Icon: ShieldCheck,
    },
    {
        role: 'mechanic',
        label: 'auth.demo_mechanic',
        Icon: Wrench,
    },
    {
        role: 'client',
        label: 'auth.demo_client',
        Icon: UserRound,
    },
] as const;

export default function Login({ status, canResetPassword, demoMode }: Props) {
    const { t } = useTranslation();
    const [demoLoginProcessing, setDemoLoginProcessing] = useState(false);

    return (
        <>
            <Head title={t('auth.login')} />

            <PasskeyVerify />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <FormField
                                name="username"
                                label={t('auth.username')}
                                error={errors.username}
                                required
                            >
                                <Input
                                    id="username"
                                    name="username"
                                    type="text"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="username"
                                    placeholder={t('placeholders.username')}
                                    aria-invalid={!!errors.username}
                                />
                            </FormField>

                            <div className="space-y-2">
                                <FormField
                                    name="password"
                                    label={t('auth.password')}
                                    error={errors.password}
                                    required
                                >
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder={t('placeholders.password')}
                                        aria-invalid={!!errors.password}
                                    />
                                </FormField>

                                {canResetPassword && (
                                    <div className="text-right">
                                        <TextLink
                                            href={request()}
                                            className="text-sm"
                                            tabIndex={5}
                                        >
                                            {t('auth.forgot_password')}?
                                        </TextLink>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label htmlFor="remember">
                                    {t('auth.remember_me')}
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-4 w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                {t('auth.login')}
                            </Button>
                        </div>

                        <div className="text-center text-sm text-muted-foreground">
                            {t('auth.no_account')}{' '}
                            <TextLink href={register()} tabIndex={6}>
                                {t('auth.register')}
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {demoMode && (
                <section className="mt-6 border-t pt-6">
                    <h2 className="mb-3 text-center text-sm font-medium">
                        {t('auth.demo_title')}
                    </h2>

                    <div className="grid gap-2">
                        {demoRoles.map(({ role, label, Icon }) => (
                            <Button
                                key={role}
                                type="button"
                                variant="outline"
                                className="w-full justify-start gap-2"
                                disabled={demoLoginProcessing}
                                onClick={() => {
                                    router.post(
                                        demoLogin.url(),
                                        { role },
                                        {
                                            onStart: () =>
                                                setDemoLoginProcessing(true),
                                            onFinish: () =>
                                                setDemoLoginProcessing(false),
                                        },
                                    );
                                }}
                            >
                                <Icon className="size-4" aria-hidden="true" />
                                {t(label)}
                            </Button>
                        ))}
                    </div>

                    <p className="mt-3 text-center text-xs text-muted-foreground">
                        {t('auth.demo_reset_notice')}
                    </p>
                </section>
            )}

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    get title() {
        return i18n.t('auth.login_title');
    },
    get description() {
        return i18n.t('auth.login_description');
    },
};
