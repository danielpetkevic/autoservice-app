import { CheckCircle2, ClipboardList, Clock3, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import DashboardStatCard from '@/components/dashboard/dashboard-stat-card';
import AssignedRepairs from '@/components/dashboard/mechanic/assigned-repairs';
import RecentRepairs from '@/components/dashboard/mechanic/recent-repairs';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { MechanicDashboardProps } from '@/types';

export default function MechanicDashboard({
    stats,
    currentRepairs,
    recentRepairs,
}: MechanicDashboardProps) {
    const { t } = useTranslation();

    const statCards = [
        {
            title: t('dashboard.assigned_repairs'),
            value: stats.assigned_repairs,
            icon: ClipboardList,
            href: repairOrdersIndex.url(),
        },
        {
            title: t('dashboard.active_repairs'),
            value: stats.active_repairs,
            icon: Wrench,
            href: repairOrdersIndex.url(),
        },
        {
            title: t('dashboard.pending_repairs'),
            value: stats.pending_repairs,
            icon: Clock3,
            href: repairOrdersIndex.url(),
        },
        {
            title: t('dashboard.completed_repairs'),
            value: stats.completed_repairs,
            icon: CheckCircle2,
            href: repairOrdersIndex.url(),
        },
    ];

    return (
        <DashboardLayout
            title={t('dashboard.mechanic_title')}
            description={t('dashboard.mechanic_description')}
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => (
                    <DashboardStatCard key={stat.title} {...stat} />
                ))}
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-2">
                <AssignedRepairs repairs={currentRepairs} />
                <RecentRepairs repairs={recentRepairs} />
            </div>
        </DashboardLayout>
    );
}
