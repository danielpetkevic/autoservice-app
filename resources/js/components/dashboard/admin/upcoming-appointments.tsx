import { CarFront } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { index as appointmentsIndex } from '@/routes/appointments';
import type { DashboardAppointment } from '@/types/dashboard';

interface Props {
    appointments: DashboardAppointment[];
}

export default function UpcomingAppointments({ appointments }: Props) {
    const { t, i18n } = useTranslation();

    const dateTime = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    return (
        <DashboardSection
            title={t('dashboard.upcoming_appointments')}
            description={t('dashboard.upcoming_description')}
            href={appointmentsIndex.url()}
        >
            {appointments.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_upcoming_appointments')}
                </p>
            ) : (
                <div className="divide-y">
                    {appointments.map((appointment) => (
                        <DashboardListItem
                            key={appointment.id}
                            icon={<CarFront className="size-4" />}
                            title={`${appointment.vehicle.brand} ${appointment.vehicle.model}`}
                            description={`${appointment.vehicle.license_plate} · ${appointment.client}`}
                            trailing={
                                <span className="text-sm font-medium whitespace-nowrap tabular-nums">
                                    {dateTime.format(
                                        new Date(appointment.appointment_at),
                                    )}
                                </span>
                            }
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
