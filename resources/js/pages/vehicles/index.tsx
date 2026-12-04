import { Link } from "@inertiajs/react";
import {
    create as vehicleCreate,
    index as vehicleIndex,
} from "@/routes/vehicles";
import { Button } from "@/components/ui/button";
import type { Vehicle } from "@/types";
import { useTranslation } from "react-i18next";
import IndexPage from "@/components/index-page";
import ItemCard from "@/components/service-associated/item-card";
import { edit, destroy } from "@/routes/vehicles";
import VehicleContent from "@/components/service-associated/cards/vehicle-content";
import { VehicleDetails } from "@/components/service-associated/cards/vehicle-details";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import { Car } from "lucide-react";

interface Props {
    vehicles: {
        data: Vehicle[];
    };
    header: string;
    paragraph: string;
    filters: {
        search: string;
    };
    can: {
        create: boolean;
    };
}

export default function VehiclesIndex({
    vehicles,
    header,
    paragraph,
    filters,
    can,
}: Props) {
    const { t } = useTranslation();
    return (
        <IndexPage
            title={header}
            description={paragraph}
            createUrl={can.create ? vehicleCreate.url() : undefined}
            createLabel="listings.add_vehicle"
            search={{
                value: filters.search,
                route: vehicleIndex.url(),
            }}
        >
            {vehicles.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <Car className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? "listings.no_search_results"
                                    : "listings.no_appointments",
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t("listings.create_appointment_empty")}
                            </p>
                        )}
                    </div>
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
                                    details={<VehicleDetails item={vehicle} />}
                                >
                                    <VehicleContent item={vehicle} />
                                </ItemCard>
                            </div>
                        ))}
                    </Masonry>
                </ResponsiveMasonry>
            )}
        </IndexPage>
    );
}
