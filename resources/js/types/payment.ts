import type { RepairOrder } from './repair-order';

export interface Payment {
    id: number;
    repair_order: RepairOrder;
    amount: number;
    paid_at: string;
    payment_method: string;
    notes: string | null;
}
