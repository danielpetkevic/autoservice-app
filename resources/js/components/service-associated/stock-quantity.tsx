import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Package } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import QuantityInput from '@/components/service-associated/quantity-input';

interface Item {
    id: number;
    name?: string;
    stock_quantity?: number | null;
}

interface Props {
    item: Item;
    can?: boolean;
}

export default function StockQuantity({ item, can }: Props) {
    const { t } = useTranslation();

    const [stockInput, setStockInput] = useState(item.stock_quantity ?? 0);

    const [stockUpdating, setStockUpdating] = useState(false);

    useEffect(() => {
        setStockInput(item.stock_quantity ?? 0);
    }, [item.stock_quantity]);

    const handleStockBlur = () => {
        if (!can || stockUpdating) return;

        const original = item.stock_quantity ?? 0;

        if (!Number.isSafeInteger(stockInput) || stockInput < 0) {
            setStockInput(original);
            return;
        }

        if (stockInput === original) return;

        setStockUpdating(true);

        router.patch(
            `/parts/${item.id}/stock`,
            { stock_quantity: stockInput },
            {
                preserveScroll: true,
                onError: () => setStockInput(original),
                onFinish: () => setStockUpdating(false),
            },
        );
    };

    const handleStockChange = (action: 'increment' | 'decrement') => {
        if (stockUpdating) return;

        setStockUpdating(true);

        router.patch(
            `/parts/${item.id}/stock`,
            { action },
            {
                preserveScroll: true,
                onFinish: () => setStockUpdating(false),
            },
        );
    };

    return (
        <div className="flex items-center gap-2.5">
            <Package className="size-4 shrink-0 text-muted-foreground" />

            <div className="flex min-w-0 flex-col gap-1">
                <p className="text-xs text-muted-foreground">
                    {t('fields.stock_quantity')}
                </p>

                {can ? (
                    <QuantityInput
                        value={stockInput}
                        onChange={setStockInput}
                        min={0}
                        disabled={stockUpdating}
                        label={`${t('fields.stock_quantity')} ${item.name ?? ''}`}
                        onBlur={handleStockBlur}
                        onIncrement={() => handleStockChange('increment')}
                        onDecrement={() => handleStockChange('decrement')}
                    />
                ) : (
                    <span className="min-w-8 text-center font-semibold tabular-nums">
                        {item.stock_quantity ?? 0}
                    </span>
                )}
            </div>
        </div>
    );
}
