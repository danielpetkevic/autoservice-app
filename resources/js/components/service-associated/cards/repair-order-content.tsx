import {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Calendar, CalendarCheck, UserRound, Engine, Car } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RepairOrder } from '@/types/repair-order';
import { repairOrderStatusClasses } from '@/lib/status-classes';

interface Props {
    item: RepairOrder;
}

export default function RepairOrderContent({ item }: Props) {
    const { t, i18n } = useTranslation();

    const formatDate = (value: string | null | undefined) => {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return '—';

        return date.toLocaleDateString(i18n.language, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    };

    return (
        <>
            <CardHeader className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Engine className="size-5" />
                    </div>

                    <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            repairOrderStatusClasses[item.status] ??
                            'bg-muted text-muted-foreground'
                        }`}
                    >
                        {t(`repair_order.${item.status}`)}
                    </span>
                </div>

                <div className="flex min-w-0 flex-row justify-between gap-8 space-y-2 rounded-xl bg-muted/40 p-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Car className="size-4" />
                            <span className="text-xs">
                                {t('navigation.vehicles')}
                            </span>
                        </div>

                        <div className="space-y-1">
                            <CardTitle className="truncate text-sm font-semibold">
                                {item.appointment.vehicle.brand}{' '}
                                {item.appointment.vehicle.model}
                            </CardTitle>

                            <CardDescription className="text-xs">
                                {item.appointment.vehicle.license_plate} ·{' '}
                                {item.appointment.vehicle.year}
                            </CardDescription>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <UserRound className="size-4" />
                            <span className="text-xs">
                                {t('repair_order.mechanic')}
                            </span>
                        </div>

                        <div className="space-y-1">
                            <p className="text-sm font-semibold wrap-break-word text-foreground">
                                {item.mechanic?.name ?? '—'}
                            </p>
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 px-5 pb-5">
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2 rounded-xl border p-3">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="size-4" />
                            <span className="text-xs">
                                {t('repair_order.start_date')}
                            </span>
                        </div>

                        <p className="text-sm font-medium">
                            {formatDate(item.start_date)}
                        </p>
                    </div>

                    <div className="space-y-2 rounded-xl border p-3">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <CalendarCheck className="size-4" />
                            <span className="text-xs">
                                {t('repair_order.completion_date')}
                            </span>
                        </div>

                        <p className="text-sm font-medium">
                            {formatDate(item.completion_date)}
                        </p>
                    </div>
                </div>
            </CardContent>
        </>
    );
}
