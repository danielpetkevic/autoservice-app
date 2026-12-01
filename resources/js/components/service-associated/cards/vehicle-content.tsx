import {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Calendar, Car, ClipboardList, Gauge } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import type { Vehicle } from '@/types/vehicle';

interface Props {
    item: Vehicle;
}

export default function VehicleContent({ item }: Props) {
    const { t, i18n } = useTranslation();

    return (
        <>
            <CardHeader className="space-y-4 p-5">
                <div className="flex items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Car className="size-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                        <CardTitle className="text-lg">
                            {item.brand} {item.model}
                        </CardTitle>
                        <CardDescription>
                            {t('vehicle.details')}
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="grid grid-cols-2 gap-3 px-5 pb-5">
                <VehicleInfo
                    icon={<Calendar className="size-4" />}
                    label={t('fields.year')}
                    value={item.year}
                />
                <VehicleInfo
                    icon={<Car className="size-4" />}
                    label={t('fields.license_plate')}
                    value={item.license_plate}
                />
                <VehicleInfo
                    icon={<ClipboardList className="size-4" />}
                    label={t('fields.vin')}
                    value={item.vin}
                />
                <VehicleInfo
                    icon={<Gauge className="size-4" />}
                    label={t('fields.mileage')}
                    value={`${new Intl.NumberFormat(i18n.language).format(item.mileage)} ${t('vehicle.unit_km')}`}
                />
            </CardContent>
        </>
    );
}

interface VehicleInfoProps {
    icon: ReactNode;
    label: string;
    value: string | number;
}

function VehicleInfo({ icon, label, value }: VehicleInfoProps) {
    return (
        <div className="min-w-0 space-y-1 rounded-xl bg-muted/40 p-3">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
                {icon}
                {label}
            </p>
            <p className="text-sm font-medium wrap-break-word">{value}</p>
        </div>
    );
}
