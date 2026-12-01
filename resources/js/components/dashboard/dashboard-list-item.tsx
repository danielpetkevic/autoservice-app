import type { ReactNode } from 'react';

interface Props {
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    trailing?: ReactNode;
}

export default function DashboardListItem({
    icon,
    title,
    description,
    trailing,
}: Props) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
            <div className="flex min-w-0 items-center gap-3">
                {icon && (
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        {icon}
                    </div>
                )}

                <div className="min-w-0 space-y-1">
                    <div className="text-sm font-medium">{title}</div>

                    {description && (
                        <div className="text-xs text-muted-foreground">
                            {description}
                        </div>
                    )}
                </div>
            </div>

            {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
    );
}
