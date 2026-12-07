import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { ShieldCheck, UserRound, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { login as demoLogin } from '@/routes/demo';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';

type Props = {
    status?: string;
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

export default function DemoLogin({ status, demoMode }: Props) {
    const { t } = useTranslation();
    const [demoLoginProcessing, setDemoLoginProcessing] = useState(false);

    return (
        <>
            <Head title={t('auth.login')} />

            {demoMode && (
                <section className="mt-6">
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

DemoLogin.layout = {
    get title() {
        return i18n.t('auth.login_title');
    },
    get description() {
        return i18n.t('auth.login_description');
    },
};
