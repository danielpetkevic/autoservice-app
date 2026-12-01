import { CalendarDays, Car, Wallet, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import DashboardStatCard from '@/components/dashboard/dashboard-stat-card';
import UpcomingAppointments from '@/components/dashboard/client/upcoming-appointments';
import ActiveRepairs from '@/components/dashboard/client/active-repairs';
import PendingPayments from '@/components/dashboard/client/pending-payments';
import MyVehicles from '@/components/dashboard/client/my-vehicles';
import { index as vehiclesIndex } from '@/routes/vehicles';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as repairOrdersIndex } from '@/routes/repair_orders';
import type { ClientDashboardProps } from '@/types';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';

export default function ClientDashboard({
    stats,
    upcomingAppointments,
    activeRepairs,
    pendingPayments,
    myVehicles,
    name,
}: ClientDashboardProps) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    const statCards = [
        {
            title: t('dashboard.my_vehicles'),
            value: stats.vehicles_count,
            icon: Car,
            href: vehiclesIndex.url(),
        },
        {
            title: t('dashboard.upcoming_appointments'),
            value: stats.upcoming_appointments,
            icon: CalendarDays,
            href: appointmentsIndex.url(),
        },
        {
            title: t('dashboard.active_repairs'),
            value: stats.active_repairs,
            icon: Wrench,
            href: repairOrdersIndex.url(),
        },
        {
            title: t('dashboard.pending_payments'),
            value: currency.format(stats.pending_payments),
            description: t('dashboard.pending_count', {
                count: stats.pending_count,
            }),
            icon: Wallet,
            href: repairOrdersIndex.url(),
        },
    ];

    return (
        <DashboardLayout
            title={t('dashboard.client_title', { name })}
            description={t('dashboard.client_description')}
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => (
                    <DashboardStatCard key={stat.title} {...stat} />
                ))}
            </div>

            <ResponsiveMasonry columnsCountBreakPoints={{ 0: 1, 750: 2 }}>
                <Masonry gutter="16px">
                    <UpcomingAppointments appointments={upcomingAppointments} />

                    <ActiveRepairs repairs={activeRepairs} />

                    <PendingPayments
                        payments={pendingPayments}
                        totalCount={stats.pending_count}
                    />

                    <MyVehicles vehicles={myVehicles} />
                </Masonry>
            </ResponsiveMasonry>
        </DashboardLayout>
    );
}
