import type { Part } from './part';

export interface RepairPart extends Part {
    pivot: {
        repair_order_id: number;
        part_id: number;
        quantity: number;
    };
}
