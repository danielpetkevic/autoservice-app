import { CarFront } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import DashboardListItem from '@/components/dashboard/dashboard-list-item';
import { index as vehiclesIndex } from '@/routes/vehicles';
import type { ClientVehicle } from '@/types';

interface Props {
    vehicles: ClientVehicle[];
}

export default function MyVehicles({ vehicles }: Props) {
    const { t, i18n } = useTranslation();

    const numberFormatter = new Intl.NumberFormat(i18n.language);

    return (
        <DashboardSection
            title={t('dashboard.my_vehicles')}
            description={t('dashboard.my_vehicles_description')}
            href={vehiclesIndex.url()}
        >
            {vehicles.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    {t('dashboard.no_vehicles')}
                </p>
            ) : (
                <div className="divide-y">
                    {vehicles.map((vehicle) => (
                        <DashboardListItem
                            key={vehicle.id}
                            icon={<CarFront className="size-4" />}
                            title={`${vehicle.brand} ${vehicle.model}`}
                            description={`${vehicle.license_plate} · ${vehicle.year ?? '—'}`}
                            trailing={
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {vehicle.mileage != null
                                        ? `${numberFormatter.format(vehicle.mileage)} km`
                                        : '—'}
                                </span>
                            }
                        />
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
