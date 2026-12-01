import ItemCard from '@/components/service-associated/item-card';
import { Calendar } from 'lucide-react';
import {
    create as repairOrderCreate,
    edit as repairOrderEdit,
    destroy as repairOrderDestroy,
    index as repairOrderIndex,
} from '@/routes/repair_orders';
import type { RepairOrder } from '@/types';
import { useTranslation } from 'react-i18next';
import RepairOrderContent from '@/components/service-associated/cards/repair-order-content';
import RepairOrderDetails from '@/components/service-associated/cards/repair-order-details';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import IndexPage from '@/components/index-page';
import { repairOrderStatusClasses } from '@/lib/status-classes';

interface Props {
    repairOrders: { data: RepairOrder[] };
    header: string;
    paragraph: string;
    filters: {
        search: string;
        status: string;
    };
    isAdmin: boolean;
    can: {
        create: boolean;
    };
}

export default function RepairOrdersIndex({
    repairOrders,
    header,
    paragraph,
    filters,
    can,
    isAdmin,
}: Props) {
    const { t } = useTranslation();
    return (
        <IndexPage
            title={header}
            description={paragraph}
            createUrl={can.create ? repairOrderCreate.url() : undefined}
            createLabel="listings.add_repair_order"
            search={{
                value: filters.search,
                route: repairOrderIndex.url(),
            }}
            statusClasses={repairOrderStatusClasses}
            status={{
                value: filters.status,
                options: {
                    pending: t('common.pending'),
                    in_progress: t('common.in_progress'),
                    completed: t('common.completed'),
                    cancelled: t('common.cancelled'),
                },
            }}
        >
            {repairOrders.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <Calendar className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'listings.no_repair_orders',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_repair_order_empty')}
                            </p>
                        )}
                    </div>
                </div>
            ) : repairOrders.data.length <= 3 ? (
                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {repairOrders.data.map((repairOrder) => (
                        <div key={repairOrder.id} className="min-w-0">
                            <ItemCard
                                editUrl={repairOrderEdit.url(repairOrder.id)}
                                deleteUrl={repairOrderDestroy.url(
                                    repairOrder.id,
                                )}
                                deleteName={`${repairOrder.appointment.vehicle.brand} ${repairOrder.appointment.vehicle.model} Repair Order`}
                                can={repairOrder.can}
                                details={
                                    <RepairOrderDetails
                                        item={repairOrder}
                                        isAdmin={isAdmin}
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
                                            isAdmin={isAdmin}
                                        />
                                    }
                                >
                                    <RepairOrderContent item={repairOrder} />
                                </ItemCard>
                            </div>
                        ))}
                    </Masonry>
                </ResponsiveMasonry>
            )}
        </IndexPage>
    );
}
