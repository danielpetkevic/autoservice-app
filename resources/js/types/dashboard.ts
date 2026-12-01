export interface DashboardStats {
    appointments_today: number;
    active_repairs: number;
    monthly_revenue: number;
    pending_payments: number;
    pending_count: number;
}

export interface DashboardVehicle {
    brand: string;
    model: string;
    license_plate: string;
}

export interface DashboardAppointment {
    id: number;
    appointment_at: string;
    vehicle: DashboardVehicle;
    client: string;
}

export interface DashboardRepair {
    id: number;
    vehicle: DashboardVehicle;
    total_cost: number;
}

export interface DashboardPart {
    id: number;
    name: string;
    sku: string;
    stock_quantity: number;
}

export interface DashboardProps {
    stats: DashboardStats;
    revenueChart: RevenueData[];
    upcomingAppointments: DashboardAppointment[];
    pendingRepairs: DashboardRepair[];
    lowStockParts: DashboardPart[];
}

export interface RevenueData {
    month: string;
    revenue: number;
}

export interface MechanicRepair {
    id: number;
    status: string;
    start_date?: string | null;
    diagnosis?: string | null;
    vehicle: {
        brand: string;
        model: string;
        license_plate: string;
    };
    client?: string;
    services_count?: number;
    updated_at?: string;
}

export interface MechanicDashboardProps {
    stats: {
        assigned_repairs: number;
        active_repairs: number;
        pending_repairs: number;
        completed_repairs: number;
    };
    currentRepairs: MechanicRepair[];
    recentRepairs: MechanicRepair[];
}

export interface ClientVehicle {
    id: number;
    brand: string;
    model: string;
    year: number | null;
    license_plate: string;
    mileage: number | null;
}

export interface ClientAppointment {
    id: number;
    appointment_at: string;
    status: string;
    vehicle: Pick<ClientVehicle, 'brand' | 'model' | 'license_plate'>;
}

export interface ClientRepair {
    id: number;
    status: string;
    start_date?: string | null;
    mechanic?: string | null;
    vehicle: Pick<ClientVehicle, 'brand' | 'model' | 'license_plate'>;
}

export interface ClientPayment {
    id: number;
    total_cost: number;
    remaining_amount: number;
    vehicle: Pick<ClientVehicle, 'brand' | 'model' | 'license_plate'>;
}

export interface ClientDashboardProps {
    stats: {
        vehicles_count: number;
        upcoming_appointments: number;
        active_repairs: number;
        pending_payments: number;
        pending_count: number;
    };
    upcomingAppointments: ClientAppointment[];
    activeRepairs: ClientRepair[];
    pendingPayments: ClientPayment[];
    myVehicles: ClientVehicle[];
    name: string;
}
