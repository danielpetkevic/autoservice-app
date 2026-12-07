import { Clock3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { ClientPayment } from '@/types';

interface Props {
    payments: ClientPayment[];
    totalCount: number;
}

export default function PendingPayments({ payments, totalCount }: Props) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    return (
        <DashboardSection
            title={t('dashboard.awaiting_payment')}
            description={t('dashboard.awaiting_description')}
            href={repairOrdersIndex.url({
                query: {
                    status: 'pending',
                },
            })}
            action={<Badge variant="secondary">{totalCount}</Badge>}
        >
            {payments.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_pending_repairs')}
                </p>
            ) : (
                <div className="divide-y">
                    {payments.map((payment) => (
                        <DashboardListItem
                            key={payment.id}
                            icon={<Clock3 className="size-4" />}
                            title={`${payment.vehicle.brand} ${payment.vehicle.model}`}
                            description={`${payment.vehicle.license_plate} · #${payment.id}`}
                            trailing={
                                <div className="space-y-2 text-right">
                                    <p className="text-sm font-semibold tabular-nums">
                                        {currency.format(
                                            payment.remaining_amount,
                                        )}
                                    </p>

                                    <Badge
                                        variant="secondary"
                                        className="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                    >
                                        {t('payment.unpaid')}
                                    </Badge>
                                </div>
                            }
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
