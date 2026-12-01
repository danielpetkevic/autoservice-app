import ItemCard from '@/components/service-associated/item-card';
import { Calendar } from 'lucide-react';
import {
    edit as appointmentEdit,
    destroy as appointmentDestroy,
    create as appointmentCreate,
    index as appointmentIndex,
} from '@/routes/appointments';
import type { Appointment } from '@/types';
import { useTranslation } from 'react-i18next';
import AppointmentContent from '@/components/service-associated/cards/appointment-content';
import IndexPage from '@/components/index-page';
import { appointmentStatusClasses } from '@/lib/status-classes';

interface Props {
    appointments: { data: Appointment[] };
    header: string;
    paragraph: string;
    filters: {
        search: string;
        status?: string;
    };
    can: {
        create: boolean;
    };
}

export default function AppointmentsIndex({
    appointments,
    header,
    paragraph,
    filters,
    can,
}: Props) {
    const { t } = useTranslation();
    return (
        <IndexPage
            title={header}
            description={paragraph}
            createUrl={can.create ? appointmentCreate.url() : undefined}
            createLabel="listings.add_appointment"
            search={{
                value: filters.search,
                route: appointmentIndex.url(),
            }}
            statusClasses={appointmentStatusClasses}
            status={{
                value: filters.status,
                options: {
                    scheduled: t('common.scheduled'),
                    completed: t('common.completed'),
                    cancelled: t('common.cancelled'),
                },
            }}
        >
            {appointments.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <Calendar className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'listings.no_appointments',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_appointment_empty')}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {appointments.data.map((appointment) => (
                        <li key={appointment.id}>
                            <ItemCard
                                editUrl={appointmentEdit.url(appointment.id)}
                                deleteUrl={appointmentDestroy.url(
                                    appointment.id,
                                )}
                                deleteName={`${appointment.vehicle.brand} ${appointment.vehicle.model} Appointment`}
                                can={appointment.can}
                            >
                                <AppointmentContent
                                    item={appointment}
                                    canManage={appointment.can.manage}
                                    canCancel={appointment.can.cancel}
                                />
                            </ItemCard>
                        </li>
                    ))}
                </ul>
            )}
        </IndexPage>
    );
}
