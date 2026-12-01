import { Badge } from '@/components/ui/badge';
import { Calendar, StickyNote, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Vehicle } from '@/types/vehicle';
import {
    appointmentStatusClasses,
    repairOrderStatusClasses,
} from '@/lib/status-classes';

interface Props {
    item: Vehicle;
}

export function VehicleDetails({ item }: Props) {
    const { t, i18n } = useTranslation();
    const appointments = item.appointments ?? [];
    const repairOrders = item.repair_orders ?? [];

    const formatDateTime = (value: string): string => {
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? '—'
            : date.toLocaleString(i18n.language, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
              });
    };

    const formatDate = (value: string | null): string => {
        if (!value) {
            return '—';
        }

        const date = new Date(`${value}T00:00:00`);

        return Number.isNaN(date.getTime())
            ? '—'
            : date.toLocaleDateString(i18n.language, {
                  dateStyle: 'medium',
              });
    };

    return (
        <div className="space-y-6">
            <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-semibold">
                    <Calendar className="size-4 text-muted-foreground" />
                    {t('listings.appointments')}
                    <Badge variant="secondary">{appointments.length}</Badge>
                </h3>

                {appointments.length > 0 ? (
                    <ul className="space-y-3">
                        {appointments.map((appointment) => (
                            <li
                                key={appointment.id}
                                className="space-y-3 rounded-xl border p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-medium">
                                        {formatDateTime(
                                            appointment.appointment_at,
                                        )}
                                    </p>
                                    <Badge
                                        className={
                                            appointmentStatusClasses[
                                                appointment.status
                                            ]
                                        }
                                    >
                                        {t(`appointment.${appointment.status}`)}
                                    </Badge>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        {t('appointment.services')}
                                    </p>
                                    {appointment.services.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {appointment.services.map(
                                                (service) => (
                                                    <Badge
                                                        key={service.id}
                                                        variant="secondary"
                                                    >
                                                        {service.name}
                                                    </Badge>
                                                ),
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            {t('appointment.no_services')}
                                        </p>
                                    )}
                                </div>

                                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <StickyNote className="mt-0.5 size-4 shrink-0" />
                                    {appointment.notes?.trim() ||
                                        t('appointment.no_notes')}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {t('listings.no_appointments')}
                    </p>
                )}
            </section>

            <section className="space-y-3 border-t pt-5">
                <h3 className="flex items-center gap-2 font-semibold">
                    <Wrench className="size-4 text-muted-foreground" />
                    {t('listings.repair_orders')}
                    <Badge variant="secondary">{repairOrders.length}</Badge>
                </h3>

                {repairOrders.length > 0 ? (
                    <ul className="space-y-3">
                        {repairOrders.map((repairOrder) => (
                            <li
                                key={repairOrder.id}
                                className="space-y-3 rounded-xl border p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-medium">
                                        {t('repair_order.title')} #
                                        {repairOrder.id}
                                    </p>
                                    <Badge
                                        className={
                                            repairOrderStatusClasses[
                                                repairOrder.status
                                            ]
                                        }
                                    >
                                        {t(
                                            `repair_order.${repairOrder.status}`,
                                        )}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.appointment')}
                                        </p>
                                        <p>
                                            {formatDateTime(
                                                repairOrder.appointment_at,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.mechanic')}
                                        </p>
                                        <p>
                                            {repairOrder.mechanic?.name ?? '—'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.start_date')}
                                        </p>
                                        <p>
                                            {formatDate(repairOrder.start_date)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.completion_date')}
                                        </p>
                                        <p>
                                            {formatDate(
                                                repairOrder.completion_date,
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-1 text-sm">
                                    <p className="text-xs text-muted-foreground">
                                        {t('repair_order.diagnosis')}
                                    </p>
                                    <p>
                                        {repairOrder.diagnosis?.trim() ||
                                            t('repair_order.no_diagnosis')}
                                    </p>
                                </div>

                                <div className="space-y-1 text-sm">
                                    <p className="text-xs text-muted-foreground">
                                        {t('repair_order.repair_notes')}
                                    </p>
                                    <p>
                                        {repairOrder.repair_notes?.trim() ||
                                            t('repair_order.no_repair_notes')}
                                    </p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.services')}
                                        </p>
                                        {repairOrder.services.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {repairOrder.services.map(
                                                    (service) => (
                                                        <Badge
                                                            key={service.id}
                                                            variant="secondary"
                                                        >
                                                            {service.name}
                                                        </Badge>
                                                    ),
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                {t('repair_order.no_services')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">
                                            {t('repair_order.parts')}
                                        </p>
                                        {repairOrder.parts.length > 0 ? (
                                            <ul className="space-y-1 text-sm">
                                                {repairOrder.parts.map(
                                                    (part) => (
                                                        <li key={part.id}>
                                                            {part.name} ×{' '}
                                                            {part.quantity}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                {t('repair_order.no_parts')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {t('listings.no_repair_orders')}
                    </p>
                )}
            </section>
        </div>
    );
}
