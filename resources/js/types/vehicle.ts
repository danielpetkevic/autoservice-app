export interface Vehicle {
    id: number;
    brand: string;
    model: string;
    year: number;
    license_plate: string;
    mileage: number;
    vin: string;
    owner?: {
        id: number;
        name: string;
    } | null;
    appointments?: VehicleAppointment[];
    repair_orders?: VehicleRepairOrder[];
    can: {
        view: boolean;
        update: boolean;
        delete: boolean;
    };
}

export interface VehicleAppointment {
    id: number;
    appointment_at: string;
    status: 'scheduled' | 'completed' | 'cancelled';
    notes: string | null;
    services: {
        id: number;
        name: string;
    }[];
}

export interface VehicleRepairOrder {
    id: number;
    appointment_id: number;
    appointment_at: string;
    status: 'in_progress' | 'completed' | 'cancelled';
    diagnosis: string | null;
    repair_notes: string | null;
    start_date: string | null;
    completion_date: string | null;
    mechanic: {
        id: number;
        name: string;
    } | null;
    services: {
        id: number;
        name: string;
    }[];
    parts: {
        id: number;
        name: string;
        sku: string;
        quantity: number;
    }[];
}
