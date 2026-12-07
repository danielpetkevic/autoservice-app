import DateTimePicker from '@/components/forms/date-time-picker';
import FormField from '@/components/forms/form-field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { RepairOrder, Vehicle } from '@/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface CreateRepairOrderInputsProps {
    appointments: (Pick<RepairOrder['appointment'], 'id' | 'appointment_at'> & {
        vehicle: Pick<Vehicle, 'brand' | 'model' | 'license_plate'>;
    })[];
    mechanics: NonNullable<RepairOrder['mechanic']>[];
    errors: Record<string, string | undefined>;
}

export default function CreateRepairOrderInputs({
    appointments,
    mechanics,
    errors,
}: CreateRepairOrderInputsProps) {
    const { t, i18n } = useTranslation();

    const appointmentDate = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'short',
        timeStyle: 'short',
    });

    const [appointmentId, setAppointmentId] = useState('');
    const [mechanicId, setMechanicId] = useState('');

    return (
        <>
            <FormField
                name="appointment_id"
                label={t('repair_order.appointment')}
                error={errors.appointment_id}
                required
            >
                <Select
                    name="appointment_id"
                    value={appointmentId}
                    onValueChange={setAppointmentId}
                >
                    <SelectTrigger
                        id="appointment_id"
                        className="w-full"
                        aria-invalid={!!errors.appointment_id}
                    >
                        <SelectValue
                            placeholder={t(
                                appointments.length
                                    ? 'placeholders.select_appointment'
                                    : 'repair_order.no_available_appointments',
                            )}
                        />
                    </SelectTrigger>

                    <SelectContent>
                        {appointments.map(({ id, appointment_at, vehicle }) => (
                            <SelectItem key={id} value={String(id)}>
                                #{id} · {vehicle.brand} {vehicle.model} (
                                {vehicle.license_plate}) ·{' '}
                                {appointmentDate.format(
                                    new Date(appointment_at),
                                )}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>

            <FormField
                name="mechanic_id"
                label={t('repair_order.mechanic')}
                error={errors.mechanic_id}
                required
            >
                <Select
                    name="mechanic_id"
                    value={mechanicId}
                    onValueChange={setMechanicId}
                >
                    <SelectTrigger
                        id="mechanic_id"
                        className="w-full"
                        aria-invalid={!!errors.mechanic_id}
                    >
                        <SelectValue
                            placeholder={t(
                                mechanics.length
                                    ? 'placeholders.select_mechanic'
                                    : 'repair_order.no_available_mechanics',
                            )}
                        />
                    </SelectTrigger>

                    <SelectContent>
                        {mechanics.map(({ id, name }) => (
                            <SelectItem key={id} value={String(id)}>
                                {name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>

            <FormField
                name="start_date"
                label={t('repair_order.start_date')}
                error={errors.start_date}
                required
            >
                <DateTimePicker name="start_date" includeTime={false} />
            </FormField>
        </>
    );
}
