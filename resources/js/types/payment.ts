export interface Payment {
    id: number;
    repair_order_id: number;
    amount: number | string;
    method: string | null;
    status: string;
    created_at: string;
    repair_order: {
        id: number;
        mechanic: {
            id: number;
            name: string;
        } | null;
        appointment: {
            user: {
                id: number;
                name: string;
            };
            vehicle: {
                id: number;
                brand: string;
                model: string;
                license_plate: string;
            };
        };
    };
}

export interface PaymentPaginator {
    data: Payment[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}
