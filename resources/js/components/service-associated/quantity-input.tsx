import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    disabled?: boolean;
    label?: string;
    onBlur?: () => void;
    onIncrement?: () => void;
    onDecrement?: () => void;
}

export default function QuantityInput({
    value,
    onChange,
    min = 0,
    max,
    disabled = false,
    label = 'Quantity',
    onBlur,
    onIncrement,
    onDecrement,
}: Props) {
    return (
        <div className="flex items-center gap-1">
            <Button
                type="button"
                variant="outline"
                size="icon-xs"
                className="cursor-pointer"
                disabled={disabled || value <= min}
                aria-label={`Decrease ${label}`}
                onClick={() =>
                    onDecrement
                        ? onDecrement()
                        : onChange(Math.max(min, value - 1))
                }
            >
                <Minus className="size-2.5" />
            </Button>

            <Input
                type="number"
                min={min}
                max={max}
                step={1}
                inputMode="numeric"
                value={value}
                disabled={disabled}
                onChange={(event) => {
                    const next = Number(event.target.value);

                    if (
                        Number.isSafeInteger(next) &&
                        next >= min &&
                        (max === undefined || next <= max)
                    ) {
                        onChange(next);
                    }
                }}
                onBlur={onBlur}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        event.currentTarget.blur();
                    }
                }}
                aria-label={label}
                className="h-8 w-12 [appearance:textfield] text-center font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <Button
                type="button"
                variant="outline"
                size="icon-xs"
                className="cursor-pointer"
                disabled={disabled || (max !== undefined && value >= max)}
                aria-label={`Increase ${label}`}
                onClick={() =>
                    onIncrement
                        ? onIncrement()
                        : onChange(
                              max === undefined
                                  ? value + 1
                                  : Math.min(max, value + 1),
                          )
                }
            >
                <Plus className="size-2.5" />
            </Button>
        </div>
    );
}
