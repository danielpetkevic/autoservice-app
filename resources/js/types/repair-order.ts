import type { Appointment } from './appointment';
import type { RepairPart } from './repair-part';
import type { Payment } from './payment';
import type { Service } from './service';

export const repairOrderStatuses = [
    'in_progress',
    'cancelled',
    'pending',
    'completed',
] as const;

export type RepairOrderStatus = (typeof repairOrderStatuses)[number];

export interface RepairOrder {
    id: number;
    appointment: Appointment;
    mechanic: {
        id: number;
        name: string;
    };
    services: Service[];
    parts: RepairPart[];
    payments: Payment[];
    status: RepairOrderStatus;
    diagnosis: string | null;
    repair_notes: string | null;
    start_date: string | null;
    completion_date: string | null;
    services_cost: number;
    parts_cost: number;
    total_cost: number;
    is_paid: boolean;
    can: {
        update: boolean;
        delete: boolean;
        pay: boolean;
    };
}
