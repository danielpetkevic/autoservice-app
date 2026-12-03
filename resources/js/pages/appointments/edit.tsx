import FormCard from '@/components/forms/form-card';
import AppointmentFormInputs from '@/components/service-associated/form-inputs/appointment-form-inputs';
import type { Appointment, Service, Vehicle } from '@/types';
import { index, update } from '@/routes/appointments';
import { Form, Head } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
    appointment: Appointment;
    vehicles: Pick<Vehicle, 'id' | 'brand' | 'model' | 'license_plate'>[];
    services: Pick<Service, 'id' | 'name'>[];
    canManage: boolean;
}

export default function AppointmentEdit({
    appointment,
    vehicles,
    services,
    canManage,
}: Props) {
    const { t } = useTranslation();
    return (
        <>
            <Head title="Edit Appointment" />

            <Form {...update.form(appointment.id)}>
                {({ processing, errors }) => (
                    <FormCard
                        title={t('appointment.edit_title')}
                        description={t('appointment.edit_description')}
                        icon={<CalendarDays className="size-6" />}
                        backUrl={index.url()}
                        backLabel={t('appointment.back_to_appointments')}
                        submitLabel={t('appointment.submit_label')}
                        processing={processing}
                    >
                        <AppointmentFormInputs
                            key={appointment.id}
                            appointment={appointment}
                            vehicles={vehicles}
                            services={services}
                            errors={errors}
                            canManage={canManage}
                        />
                    </FormCard>
                )}
            </Form>
        </>
    );
}
