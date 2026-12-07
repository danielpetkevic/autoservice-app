import { CarFront } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { MechanicRepair } from '@/types';

interface Props {
    repairs: MechanicRepair[];
}

export default function AssignedRepairs({ repairs }: Props) {
    const { t } = useTranslation();

    return (
        <DashboardSection
            title={t('dashboard.current_repairs')}
            description={t('dashboard.current_repairs_description')}
            href={repairOrdersIndex.url({
                query: {
                    status: 'in_progress',
                },
            })}
        >
            {repairs.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_current_repairs')}
                </p>
            ) : (
                <div className="divide-y">
                    {repairs.map((repair) => (
                        <DashboardListItem
                            key={repair.id}
                            icon={<CarFront className="size-4" />}
                            title={`${repair.vehicle.brand} ${repair.vehicle.model}`}
                            description={
                                <div className="space-y-1">
                                    <p>
                                        {repair.vehicle.license_plate}
                                        {repair.client && ` · ${repair.client}`}
                                    </p>

                                    {repair.diagnosis && (
                                        <p className="line-clamp-2">
                                            {repair.diagnosis}
                                        </p>
                                    )}

                                    <p>
                                        {t('dashboard.services_count', {
                                            count: repair.services_count ?? 0,
                                        })}
                                    </p>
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
