import type { Service } from '@/types';
import type { Vehicle } from '@/types';

export const appointmentStatuses = [
    'scheduled',
    'completed',
    'cancelled',
] as const;

export type AppointmentStatus = (typeof appointmentStatuses)[number];

export interface Appointment {
    id: number;
    vehicle: Vehicle;
    services: Service[];
    appointment_at: string;
    status: AppointmentStatus;
    notes: string | null;
    can: {
        update: boolean;
        delete: boolean;
        manage: boolean;
        cancel: boolean;
    };
}
