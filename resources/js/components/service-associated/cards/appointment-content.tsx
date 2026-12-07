import {
    CardHeader,
    CardContent,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Car, Clock3, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Appointment } from '@/types/appointment';
import { Button } from '@/components/ui/button';
import { Check, X, StickyNote, LoaderCircle } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { format } from 'date-fns';
import { enUS, lt, pl } from 'date-fns/locale';
import { appointmentStatusClasses } from '@/lib/status-classes';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';

interface Props {
    item: Appointment;
    canManage: boolean;
    canCancel: boolean;
}

export default function AppointmentContent({
    item,
    canManage,
    canCancel,
}: Props) {
    const { t, i18n } = useTranslation();

    const date = new Date(item.appointment_at);

    const locales = { en: enUS, lt, pl };

    const language = i18n.language.split('-')[0] as keyof typeof locales;
    const locale = locales[language] ?? enUS;

    const formattedDate = Number.isNaN(date.getTime())
        ? '—'
        : format(date, language === 'en' ? "do 'of' MMMM, yyyy" : 'PPP', {
              locale,
          });

    const formattedTime = Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleTimeString(i18n.language, {
              hour: '2-digit',
              minute: '2-digit',
          });

    const [processingStatus, setProcessingStatus] = useState<
        'completed' | 'cancelled' | null
    >(null);

    const handleStatusComplete = (status: 'completed') => {
        if (
            !canManage ||
            processingStatus !== null ||
            item.status !== 'scheduled'
        )
            return;

        setProcessingStatus(status);

        router.patch(
            `/appointments/${item.id}/status`,
            { status },
            {
                preserveScroll: true,
                onFinish: () => setProcessingStatus(null),
            },
        );
    };

    const handleStatusCancel = (status: 'cancelled') => {
        if (
            !canCancel ||
            processingStatus !== null ||
            item.status !== 'scheduled'
        )
            return;

        setProcessingStatus(status);

        router.patch(
            `/appointments/${item.id}/cancel`,
            { status },
            {
                preserveScroll: true,
                onFinish: () => setProcessingStatus(null),
            },
        );
    };

    return (
        <>
            <CardHeader className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Calendar className="size-5" />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                appointmentStatusClasses[item.status]
                            }`}
                        >
                            {t(`appointment.${item.status}`)}
                        </span>

                        {canManage && item.status === 'scheduled' ? (
                            <div className="flex items-center gap-1">
                                <Tooltip>
                                    <TooltipContent>
                                        <p>{t('appointment.complete')}</p>
                                    </TooltipContent>
                                    <TooltipTrigger>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            className="cursor-pointer text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400"
                                            onClick={() =>
                                                handleStatusComplete(
                                                    'completed',
                                                )
                                            }
                                            disabled={processingStatus !== null}
                                            aria-label={t(
                                                'appointment.complete',
                                            )}
                                            title={t('appointment.complete')}
                                        >
                                            {processingStatus ===
                                            'completed' ? (
                                                <LoaderCircle className="size-4 animate-spin" />
                                            ) : (
                                                <Check className="size-4" />
                                            )}
                                        </Button>
                                    </TooltipTrigger>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipContent>
                                        <p>{t('appointment.cancel')}</p>
                                    </TooltipContent>
                                    <TooltipTrigger>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            className="cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                                handleStatusCancel('cancelled')
                                            }
                                            disabled={processingStatus !== null}
                                            aria-label={t('appointment.cancel')}
                                            title={t('appointment.cancel')}
                                        >
                                            {processingStatus ===
                                            'cancelled' ? (
                                                <LoaderCircle className="size-4 animate-spin" />
                                            ) : (
                                                <X className="size-4" />
                                            )}
                                        </Button>
                                    </TooltipTrigger>
                                </Tooltip>
                            </div>
                        ) : (
                            canCancel && (
                                <Tooltip>
                                    <TooltipContent>
                                        <p>{t('appointment.cancel')}</p>
                                    </TooltipContent>
                                    <TooltipTrigger>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            className="cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                                handleStatusCancel('cancelled')
                                            }
                                            disabled={processingStatus !== null}
                                            aria-label={t('appointment.cancel')}
                                            title={t('appointment.cancel')}
                                        >
                                            {processingStatus ===
                                            'cancelled' ? (
                                                <LoaderCircle className="size-4 animate-spin" />
                                            ) : (
                                                <X className="size-4" />
                                            )}
                                        </Button>
                                    </TooltipTrigger>
                                </Tooltip>
                            )
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 p-4">
                    <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Car className="size-4 shrink-0" />
                            <span className="text-xs font-medium">
                                {t('appointment.vehicle')}
                            </span>
                        </div>

                        <CardTitle className="truncate text-sm font-semibold">
                            {item.vehicle.brand} {item.vehicle.model}
                        </CardTitle>

                        <CardDescription className="text-xs">
                            {item.vehicle.year} · {item.vehicle.license_plate}
                        </CardDescription>
                    </div>

                    <div className="shrink-0 space-y-1.5 text-right">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="size-4 shrink-0" />
                            <span className="text-xs font-medium">
                                {t('appointment.date')}
                            </span>
                        </div>
                        <p className="text-sm font-semibold">{formattedDate}</p>

                        <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                            <Clock3 className="size-3.5" />
                            <span>{formattedTime}</span>
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 px-5 pb-5">
                <div className="space-y-2 border-t pt-3">
                    <div className="flex items-center gap-2">
                        <Wrench className="size-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                            {t('appointment.services')}
                        </span>
                    </div>

                    {item.services?.length ? (
                        <div className="flex flex-wrap gap-2">
                            {item.services.map((service) => (
                                <Badge key={service.id} variant="secondary">
                                    {service.name}
                                </Badge>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            {t('appointment.no_services')}
                        </p>
                    )}
                </div>
                <div className="space-y-2 border-t pt-3">
                    <div className="flex items-center gap-2">
                        <StickyNote className="size-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">
                            {t('appointment.notes')}
                        </span>
                    </div>

                    <p className="text-sm wrap-break-word whitespace-pre-wrap">
                        {item.notes?.trim() ? (
                            item.notes
                        ) : (
                            <span className="text-muted-foreground">
                                {t('appointment.no_notes')}
                            </span>
                        )}
                    </p>
                </div>
            </CardContent>
        </>
    );
}
