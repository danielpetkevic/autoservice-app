import { CalendarDays, Clock3, Wallet, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import DashboardStatCard from '@/components/dashboard/dashboard-stat-card';
import UpcomingAppointments from '@/components/dashboard/admin/upcoming-appointments';
import PendingRepairs from '@/components/dashboard/admin/pending-repairs';
import InventoryAlerts from '@/components/dashboard/admin/inventory-alerts';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import { index as paymentsIndex } from '@/routes/payments';
import type { DashboardProps } from '@/types/dashboard';
import { Masonry, ResponsiveMasonry } from 'react-responsive-masonry';
import RevenueChart from '@/components/dashboard/admin/revenue-chart';

export default function AdminDashboard({
    stats,
    upcomingAppointments,
    pendingRepairs,
    lowStockParts,
    revenueChart,
}: DashboardProps) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    const statCards = [
        {
            title: t('dashboard.appointments_today'),
            value: stats.appointments_today,
            description: t('dashboard.appointments_description'),
            icon: CalendarDays,
            href: appointmentsIndex.url(),
        },
        {
            title: t('dashboard.active_repairs'),
            value: stats.active_repairs,
            description: t('dashboard.active_repairs_description'),
            icon: Wrench,
            href: repairOrdersIndex.url(),
        },
        {
            title: t('dashboard.monthly_revenue'),
            value: currency.format(stats.monthly_revenue),
            description: t('dashboard.monthly_revenue_description'),
            icon: Wallet,
            href: paymentsIndex.url(),
        },
        {
            title: t('dashboard.pending_payments'),
            value: currency.format(stats.pending_payments),
            description: t('dashboard.pending_count', {
                count: stats.pending_count,
            }),
            icon: Clock3,
            href: repairOrdersIndex.url(),
        },
    ];

    return (
        <DashboardLayout
            title={t('dashboard.admin_title')}
            description={t('dashboard.admin_description')}
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => (
                    <DashboardStatCard key={stat.title} {...stat} />
                ))}
            </div>

            <ResponsiveMasonry columnsCountBreakPoints={{ 0: 1, 750: 2 }}>
                <Masonry gutter="16px">
                    <UpcomingAppointments appointments={upcomingAppointments} />

                    <PendingRepairs
                        repairs={pendingRepairs}
                        totalCount={stats.pending_count}
                    />
                    <RevenueChart data={revenueChart} />
                    <InventoryAlerts parts={lowStockParts} />
                </Masonry>
            </ResponsiveMasonry>
        </DashboardLayout>
    );
}
