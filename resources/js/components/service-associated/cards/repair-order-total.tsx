import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import type { RepairOrder } from '@/types';
import { CheckCircle2, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';
import { pay } from '@/routes/repair_orders';

interface Props {
    item: RepairOrder;
    isAdmin: boolean;
}

export default function RepairOrderTotalCost({ item, isAdmin }: Props) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    const [isPaying, setIsPaying] = useState(false);

    const handlePay = () => {
        if (isPaying || item.is_paid || !item.can.pay) return;

        router.post(
            pay.url(item.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setIsPaying(true),
                onFinish: () => setIsPaying(false),
            },
        );
    };

    return (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 p-4">
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="min-w-0 cursor-help space-y-1">
                        <p className="text-xs text-muted-foreground">
                            {t('repair_order.total_cost')}
                        </p>

                        <p className="text-lg font-semibold tabular-nums">
                            {currency.format(item.total_cost)}
                        </p>
                    </div>
                </TooltipTrigger>

                <TooltipContent
                    side="top"
                    sideOffset={8}
                    className="w-max max-w-[90vw] rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg"
                >
                    <div className="space-y-3">
                        <div className="flex justify-between gap-6 text-sm">
                            <span className="text-muted-foreground">
                                {t('repair_order.services_cost')}
                            </span>
                            <span className="tabular-nums">
                                {currency.format(item.services_cost)}
                            </span>
                        </div>

                        <div className="flex justify-between gap-6 text-sm">
                            <span className="text-muted-foreground">
                                {t('repair_order.parts_cost')}
                            </span>
                            <span className="tabular-nums">
                                {currency.format(item.parts_cost)}
                            </span>
                        </div>

                        <div className="flex justify-between gap-6 border-t pt-3 text-sm font-semibold">
                            <span>{t('repair_order.total_cost')}</span>
                            <span className="tabular-nums">
                                {currency.format(item.total_cost)}
                            </span>
                        </div>
                    </div>
                </TooltipContent>
            </Tooltip>

            {isAdmin ? (
                <Badge
                    variant="secondary"
                    className={
                        item.is_paid
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }
                >
                    {t(item.is_paid ? 'payment.paid' : 'payment.unpaid')}
                </Badge>
            ) : item.is_paid ? (
                <Button type="button" variant="outline" size="sm" disabled>
                    <CheckCircle2 className="size-4" />
                    {t('payment.paid')}
                </Button>
            ) : item.can.pay ? (
                <Button
                    type="button"
                    size="sm"
                    onClick={handlePay}
                    disabled={isPaying}
                >
                    {isPaying ? <Spinner /> : <CreditCard className="size-4" />}

                    {isPaying ? t('payment.processing') : t('payment.pay')}
                </Button>
            ) : (
                <Tooltip>
                    <TooltipTrigger>
                        <Badge variant="secondary">{t('payment.cannot')}</Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="text-sm">
                            {t('payment.cannot_explanation')}
                        </p>
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
