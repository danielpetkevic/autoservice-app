import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { DashboardRepair } from '@/types/dashboard';

interface Props {
    repairs: DashboardRepair[];
    totalCount: number;
}

export default function PendingRepairs({ repairs, totalCount }: Props) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    return (
        <DashboardSection
            title={t('dashboard.awaiting_payment')}
            description={t('dashboard.awaiting_description')}
            href={repairOrdersIndex.url()}
            action={<Badge variant="secondary">{totalCount}</Badge>}
        >
            {repairs.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_pending_repairs')}
                </p>
            ) : (
                <div className="divide-y">
                    {repairs.map((repair) => (
                        <DashboardListItem
                            key={repair.id}
                            title={`${repair.vehicle.brand} ${repair.vehicle.model}`}
                            description={`#${repair.id} · ${repair.vehicle.license_plate}`}
                            trailing={
                                <div className="space-y-1 text-right">
                                    <p className="text-sm font-semibold tabular-nums">
                                        {currency.format(repair.total_cost)}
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
