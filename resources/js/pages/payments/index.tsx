import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { PaymentPaginator } from '@/types/payment';
import { index as paymentIndex } from '@/routes/payments';
import IndexPage from '@/components/index-page';

interface Props {
    payments: PaymentPaginator;
    filters: {
        search: string;
    };
}

export default function PaymentsIndex({ payments, filters }: Props) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    return (
        <IndexPage
            title="navigation.payments"
            description="payment.index_description"
            search={{
                value: filters.search,
                route: paymentIndex.url(),
            }}
        >
            {payments.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <CreditCard className="size-10 text-muted-foreground" />

                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'payment.no_payments',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('payment.no_payments_description')}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40">
                                <TableHead>{t('payment.id')}</TableHead>
                                <TableHead>
                                    {t('repair_order.appointment')}
                                </TableHead>
                                <TableHead>
                                    {t('appointment.vehicle')}
                                </TableHead>
                                <TableHead>{t('fields.owner')}</TableHead>
                                <TableHead>
                                    {t('repair_order.mechanic')}
                                </TableHead>
                                <TableHead>{t('payment.method')}</TableHead>
                                <TableHead>{t('fields.status')}</TableHead>
                                <TableHead className="text-right">
                                    {t('fields.price')}
                                </TableHead>
                                <TableHead>{t('payment.date')}</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {payments.data.map((payment) => {
                                const repairOrder = payment.repair_order;
                                const appointment = repairOrder.appointment;
                                const vehicle = appointment.vehicle;

                                return (
                                    <TableRow key={payment.id}>
                                        <TableCell className="font-medium tabular-nums">
                                            #{payment.id}
                                        </TableCell>

                                        <TableCell className="tabular-nums">
                                            #{repairOrder.id}
                                        </TableCell>

                                        <TableCell>
                                            <div className="space-y-1">
                                                <p className="font-medium">
                                                    {vehicle.brand}{' '}
                                                    {vehicle.model}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {vehicle.license_plate}
                                                </p>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            {appointment.user.name}
                                        </TableCell>

                                        <TableCell>
                                            {repairOrder.mechanic?.name ?? '—'}
                                        </TableCell>

                                        <TableCell className="capitalize">
                                            {payment.method ?? '—'}
                                        </TableCell>

                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className={
                                                    payment.status ===
                                                    'completed'
                                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                        : payment.status ===
                                                            'pending'
                                                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                                          : 'bg-destructive/10 text-destructive'
                                                }
                                            >
                                                {t(
                                                    `payment.${payment.status}`,
                                                    {
                                                        defaultValue:
                                                            payment.status,
                                                    },
                                                )}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                                            {currency.format(
                                                Number(payment.amount),
                                            )}
                                        </TableCell>

                                        <TableCell className="whitespace-nowrap text-muted-foreground">
                                            {dateFormatter.format(
                                                new Date(payment.created_at),
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            {payments.last_page > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                        {payments.from}–{payments.to} / {payments.total}
                    </p>

                    <div className="flex flex-wrap items-center gap-1">
                        {payments.links.map((link, index) => (
                            <Button
                                key={index}
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                disabled={!link.url}
                                asChild={!!link.url}
                            >
                                {link.url ? (
                                    <Link href={link.url}>
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </Link>
                                ) : (
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                )}
                            </Button>
                        ))}
                    </div>
                </div>
            )}
        </IndexPage>
    );
}
