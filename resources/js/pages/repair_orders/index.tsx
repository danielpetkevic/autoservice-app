import ItemCard from '@/components/service-associated/item-card';
import { Button } from '@/components/ui/button';
import { Head, Link } from '@inertiajs/react';
import { Calendar, Plus } from 'lucide-react';
import {
    create as repairOrderCreate,
    edit as repairOrderEdit,
    destroy as repairOrderDestroy,
} from '@/routes/repair_orders';
import type { RepairOrder } from '@/types';
import { useTranslation } from 'react-i18next';
import RepairOrderContent from '@/components/service-associated/cards/repair-order-content';
import RepairOrderDetails from '@/components/service-associated/cards/repair-order-details';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';

interface Props {
    repairOrders: { data: RepairOrder[] };
    header: string;
    paragraph: string;
    can: {
        create: boolean;
    };
}

export default function RepairOrdersIndex({
    repairOrders,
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
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {t(header)}
                        </h1>
                        <p className="text-muted-foreground">{t(paragraph)}</p>
                    </div>

                    {can.create && (
                        <Button size="lg" asChild>
                            <Link href={repairOrderCreate.url()}>
                                <Plus className="size-4" />
                                {t('listings.add_repair_order')}
                            </Link>
                        </Button>
                    )}
                </header>

                {repairOrders.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                        <Calendar className="size-10 text-muted-foreground" />
                        <div className="space-y-1">
                            <h2 className="font-semibold">
                                {t('listings.no_repair_orders')}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_repair_order_empty')}
                            </p>
                        </div>
                    </div>
                ) : repairOrders.data.length <= 3 ? (
                    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {repairOrders.data.map((repairOrder) => (
                            <div key={repairOrder.id} className="min-w-0">
                                <ItemCard
                                    editUrl={repairOrderEdit.url(
                                        repairOrder.id,
                                    )}
                                    deleteUrl={repairOrderDestroy.url(
                                        repairOrder.id,
                                    )}
                                    deleteName={`${repairOrder.appointment.vehicle.brand} ${repairOrder.appointment.vehicle.model} Repair Order`}
                                    can={repairOrder.can}
                                    details={
                                        <RepairOrderDetails
                                            item={repairOrder}
                                        />
                                    }
                                >
                                    <RepairOrderContent item={repairOrder} />
                                </ItemCard>
                            </div>
                        ))}
                    </div>
                ) : (
                    <ResponsiveMasonry
                        columnsCountBreakPoints={{
                            0: 1,
                            700: 2,
                            1050: 3,
                        }}
                    >
                        <Masonry gutter="16px">
                            {repairOrders.data.map((repairOrder) => (
                                <div
                                    key={repairOrder.id}
                                    className="w-full min-w-0"
                                >
                                    <ItemCard
                                        can={repairOrder.can}
                                        editUrl={repairOrderEdit.url(
                                            repairOrder.id,
                                        )}
                                        deleteUrl={repairOrderDestroy.url(
                                            repairOrder.id,
                                        )}
                                        details={
                                            <RepairOrderDetails
                                                item={repairOrder}
                                            />
                                        }
                                    >
                                        <RepairOrderContent
                                            item={repairOrder}
                                        />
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
