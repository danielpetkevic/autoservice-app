import { Head, Link } from '@inertiajs/react';
import { create as vehicleCreate } from '@/routes/vehicles';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/types';
import { useTranslation } from 'react-i18next';
import ItemCard from '@/components/service-associated/item-card';
import { edit, destroy } from '@/routes/vehicles';
import VehicleContent from '@/components/service-associated/cards/vehicle-content';
import { VehicleDetails } from '@/components/service-associated/cards/vehicle-details';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';

interface Props {
    vehicles: {
        data: Vehicle[];
    };
    header: string;
    paragraph: string;
    can: {
        create: boolean;
    };
}

export default function VehiclesIndex({
    vehicles,
    header,
    paragraph,
    can,
}: Props) {
    const { t } = useTranslation();
    return (
        <>
            <Head title={t(header)} />

            <div className="space-y-8 p-6">
                <header className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {t(header)}
                        </h1>
                        <p className="text-muted-foreground">{t(paragraph)}</p>
                    </div>

                    {can.create && (
                        <Button size="lg" asChild>
                            <Link href={vehicleCreate()}>
                                {t('listings.add_vehicle')}
                            </Link>
                        </Button>
                    )}
                </header>

                {vehicles.data.length === 0 ? (
                    <div className="space-y-4 text-center">
                        <p className="text-muted-foreground">
                            {t('listings.no_vehicles_found')}
                        </p>

                        {can.create && (
                            <Button variant="outline" asChild>
                                <Link href={vehicleCreate()}>
                                    {t('listings.add_vehicle')}
                                </Link>
                            </Button>
                        )}
                    </div>
                ) : vehicles.data.length <= 2 ? (
                    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                        {vehicles.data.map((vehicle) => (
                            <div key={vehicle.id} className="min-w-0">
                                <ItemCard
                                    editUrl={edit.url(vehicle.id)}
                                    deleteUrl={destroy.url(vehicle.id)}
                                    deleteName={`${vehicle.brand} ${vehicle.model}`}
                                    can={vehicle.can}
                                    details={<VehicleDetails item={vehicle} />}
                                >
                                    <VehicleContent item={vehicle} />
                                </ItemCard>
                            </div>
                        ))}
                    </div>
                ) : (
                    <ResponsiveMasonry
                        columnsCountBreakPoints={{
                            0: 1,
                            900: 2,
                        }}
                    >
                        <Masonry gutter="16px">
                            {vehicles.data.map((vehicle) => (
                                <div
                                    key={vehicle.id}
                                    className="w-full min-w-0"
                                    role="listitem"
                                >
                                    <ItemCard
                                        editUrl={edit.url(vehicle.id)}
                                        deleteUrl={destroy.url(vehicle.id)}
                                        deleteName={`${vehicle.brand} ${vehicle.model}`}
                                        can={vehicle.can}
                                        details={
                                            <VehicleDetails item={vehicle} />
                                        }
                                    >
                                        <VehicleContent item={vehicle} />
                                    </ItemCard>
                                </div>
                            ))}
                        </Masonry>
                    </ResponsiveMasonry>
                )}
            </div>
        </>
    );
}
