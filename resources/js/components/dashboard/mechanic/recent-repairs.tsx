import { Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { MechanicRepair } from '@/types';
import { repairOrderStatusClasses } from '@/lib/status-classes';

interface Props {
    repairs: MechanicRepair[];
}

export default function RecentRepairs({ repairs }: Props) {
    const { t, i18n } = useTranslation();

    const formatter = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    return (
        <DashboardSection
            title={t('dashboard.recent_repairs')}
            description={t('dashboard.recent_repairs_description')}
            href={repairOrdersIndex.url()}
        >
            {repairs.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_recent_repairs')}
                </p>
            ) : (
                <div className="divide-y">
                    {repairs.map((repair) => (
                        <DashboardListItem
                            key={repair.id}
                            icon={<Wrench className="size-4" />}
                            title={`${repair.vehicle.brand} ${repair.vehicle.model}`}
                            description={`${repair.vehicle.license_plate} · #${repair.id}`}
                            trailing={
                                <div className="space-y-2 text-right">
                                    <Badge
                                        variant="secondary"
                                        className={
                                            repairOrderStatusClasses[
                                                repair.status as keyof typeof repairOrderStatusClasses
                                            ]
                                        }
                                    >
                                        {t(`repair_order.${repair.status}`)}
                                    </Badge>

                                    {repair.updated_at && (
                                        <p className="text-xs text-muted-foreground">
                                            {formatter.format(
                                                new Date(repair.updated_at),
                                            )}
                                        </p>
                                    )}
                                </div>
                            }
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
