import {
    ClipboardList,
    Package,
    StickyNote,
    Wrench,
    XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RepairOrder } from '@/types';
import { Badge } from '@/components/ui/badge';
import RepairOrderTotalCost from './repair-order-total';

interface Props {
    item: RepairOrder;
    isAdmin: boolean;
}

export default function RepairOrderDetails({ item, isAdmin }: Props) {
    const { t } = useTranslation();

    const performedServiceIds = new Set(
        item.services.map((service) => service.id),
    );

    const cancelledServices = item.appointment.services.filter(
        (service) => !performedServiceIds.has(service.id),
    );

    return (
        <div className="space-y-5">
            <section className="space-y-3">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <ClipboardList className="size-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                            {t('repair_order.diagnosis')}
                        </span>
                    </div>
                    {item.diagnosis ? (
                        <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
                            {item.diagnosis}
                        </p>
                    ) : (
                        <p className="text-muted-foreground">
                            {t('repair_order.no_diagnosis')}
                        </p>
                    )}
                </div>
                <div className="space-y-2 border-t pt-3">
                    <div className="flex items-center gap-2">
                        <StickyNote className="size-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                            {t('repair_order.repair_notes')}
                        </span>
                    </div>
                    <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
                        {item.repair_notes?.trim() ? (
                            item.repair_notes
                        ) : (
                            <span className="text-muted-foreground">
                                {t('repair_order.no_repair_notes')}
                            </span>
                        )}
                    </p>
                </div>
            </section>
            <section className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2">
                    <Wrench className="size-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                        {t('repair_order.services')}
                    </p>
                </div>

                {item.services?.length ? (
                    <div className="space-y-2">
                        {item.services.map((service) => (
                            <div
                                key={service.id}
                                className="flex items-start justify-between gap-3 text-sm"
                            >
                                <span>{service.name}</span>

                                <span className="shrink-0 font-medium tabular-nums">
                                    {Number(service.price).toFixed(2)}€
                                </span>
                            </div>
                        ))}

                        {cancelledServices.length > 0 && (
                            <section className="space-y-3 border-t pt-4">
                                <div className="flex items-center gap-2">
                                    <XCircle className="size-4 text-muted-foreground" />

                                    <p className="text-xs text-muted-foreground">
                                        {t('repair_order.cancelled_services')}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {cancelledServices.map((service) => (
                                        <Badge
                                            key={service.id}
                                            variant="outline"
                                            className="border-destructive/20 bg-destructive/5 text-muted-foreground line-through"
                                        >
                                            {service.name}
                                        </Badge>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {t('repair_order.no_services')}
                    </p>
                )}
            </section>

            <section className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2">
                    <Package className="size-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                        {t('repair_order.parts')}
                    </p>
                </div>

                {item.parts?.length ? (
                    <div className="space-y-2">
                        {item.parts.map((part) => (
                            <div
                                key={part.id}
                                className="flex items-start justify-between gap-3 text-sm"
                            >
                                <span>
                                    {part.name}
                                    {' × '}
                                    {part.pivot.quantity}
                                </span>

                                <span className="shrink-0 font-medium tabular-nums">
                                    {(
                                        Number(part.price) * part.pivot.quantity
                                    ).toFixed(2)}{' '}
                                    €
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {t('repair_order.no_parts')}
                    </p>
                )}
            </section>

            <section className="space-y-3 border-t pt-4">
                <RepairOrderTotalCost item={item} isAdmin={isAdmin} />
            </section>
        </div>
    );
}
