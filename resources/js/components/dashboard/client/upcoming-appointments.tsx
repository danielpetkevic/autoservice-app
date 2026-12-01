import { CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { Badge } from '@/components/ui/badge';
import { index as appointmentsIndex } from '@/routes/appointments';
import type { ClientAppointment } from '@/types';

interface Props {
    appointments: ClientAppointment[];
}

export default function UpcomingAppointments({ appointments }: Props) {
    const { t, i18n } = useTranslation();

    const formatter = new Intl.DateTimeFormat(i18n.language, {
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
                            icon={<CalendarDays className="size-4" />}
                            title={`${appointment.vehicle.brand} ${appointment.vehicle.model}`}
                            description={appointment.vehicle.license_plate}
                            trailing={
                                <div className="space-y-2 text-right">
                                    <p className="text-sm font-medium tabular-nums">
                                        {formatter.format(
                                            new Date(
                                                appointment.appointment_at,
                                            ),
                                        )}
                                    </p>

                                    <Badge variant="secondary">
                                        {t('dashboard.scheduled')}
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
