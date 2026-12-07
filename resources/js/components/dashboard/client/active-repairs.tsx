import { Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { ClientRepair } from '@/types';

interface Props {
    repairs: ClientRepair[];
}

export default function ActiveRepairs({ repairs }: Props) {
    const { t } = useTranslation();

    return (
        <DashboardSection
            title={t('dashboard.my_active_repairs')}
            description={t('dashboard.my_active_repairs_description')}
            href={repairOrdersIndex.url({
                query: {
                    status: 'in_progress',
                },
            })}
        >
            {repairs.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_active_repairs')}
                </p>
            ) : (
                <div className="divide-y">
                    {repairs.map((repair) => (
                        <DashboardListItem
                            key={repair.id}
                            icon={<Wrench className="size-4" />}
                            title={`${repair.vehicle.brand} ${repair.vehicle.model}`}
                            description={
                                <div className="space-y-1">
                                    <p>
                                        {repair.vehicle.license_plate}
                                        {' · #'}
                                        {repair.id}
                                    </p>

                                    {repair.mechanic && (
                                        <p>
                                            {t('dashboard.mechanic')}:{' '}
                                            {repair.mechanic}
                                        </p>
                                    )}
                                </div>
                            }
                            trailing={
                                <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    {t('dashboard.in_progress')}
                                </Badge>
                            }
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
