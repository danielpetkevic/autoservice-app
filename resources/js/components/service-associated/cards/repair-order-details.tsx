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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';

interface Props {
    item: RepairOrder;
}

export default function RepairOrderDetails({ item }: Props) {
    const { i18n, t } = useTranslation();

    const performedServiceIds = new Set(
        item.services.map((service) => service.id),
    );

    const cancelledServices = item.appointment.services.filter(
        (service) => !performedServiceIds.has(service.id),
    );

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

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
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div className="flex cursor-help items-center justify-between gap-3 rounded-xl bg-muted/40 p-4">
                            <span className="text-sm text-muted-foreground">
                                {t('repair_order.total_cost')}
                            </span>
                            <span className="font-semibold tabular-nums">
                                {currency.format(item.total_cost)}
                            </span>
                        </div>
                    </TooltipTrigger>

                    <TooltipContent
                        side="top"
                        align="center"
                        sideOffset={8}
                        className="w-fit rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-6 text-sm">
                                <span className="text-muted-foreground">
                                    {t('repair_order.services_cost')}
                                </span>
                                <span className="shrink-0 font-medium tabular-nums">
                                    {currency.format(item.services_cost)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-6 text-sm">
                                <span className="text-muted-foreground">
                                    {t('repair_order.parts_cost')}
                                </span>
                                <span className="shrink-0 font-medium tabular-nums">
                                    {currency.format(item.parts_cost)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-6 border-t pt-3 text-sm">
                                <span className="font-semibold">
                                    {t('repair_order.total_cost')}
                                </span>
                                <span className="shrink-0 font-semibold tabular-nums">
                                    {currency.format(item.total_cost)}
                                </span>
                            </div>
                        </div>
                    </TooltipContent>
                </Tooltip>
            </section>
        </div>
    );
}
