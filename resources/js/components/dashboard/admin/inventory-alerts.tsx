import { AlertTriangle, Package } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DashboardSection from '@/components/dashboard/dashboard-section';
import { Badge } from '@/components/ui/badge';
import { index as partsIndex } from '@/routes/parts';
import type { DashboardPart } from '@/types/dashboard';

interface Props {
    parts: DashboardPart[];
}

export default function InventoryAlerts({ parts }: Props) {
    const { t } = useTranslation();

    return (
        <DashboardSection
            title={t('dashboard.inventory_alerts')}
            description={t('dashboard.inventory_description')}
            href={partsIndex.url()}
            icon={<AlertTriangle className="size-4 text-amber-500" />}
        >
            {parts.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                    {t('dashboard.inventory_healthy')}
                </p>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {parts.map((part) => (
                        <div
                            key={part.id}
                            className="flex items-center justify-between gap-3 rounded-xl border p-4"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <Package className="size-4 shrink-0 text-muted-foreground" />

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {part.name}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {part.sku}
                                    </p>
                                </div>
                            </div>

                            <Badge
                                variant="secondary"
                                className="shrink-0 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            >
                                {part.stock_quantity}
                            </Badge>
                        </div>
                    ))}
                </div>
            )}
        </DashboardSection>
    );
}
