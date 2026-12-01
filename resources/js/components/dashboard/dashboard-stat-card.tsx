import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface Props {
    title: string;
    value: string | number;
    description?: string;
    icon: LucideIcon;
    href?: string;
    footer?: ReactNode;
}

export default function DashboardStatCard({
    title,
    value,
    description,
    icon: Icon,
    href,
    footer,
}: Props) {
    const content = (
        <Card className="h-full gap-3 transition-colors group-hover:bg-muted/30">
            <CardHeader>
                <div className="flex items-center justify-between gap-3">
                    <CardDescription>{title}</CardDescription>

                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                </div>

                <CardTitle className="text-2xl font-semibold tabular-nums">
                    {value}
                </CardTitle>
            </CardHeader>

            {(description || footer || href) && (
                <CardContent className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        {description && (
                            <p className="text-xs text-muted-foreground">
                                {description}
                            </p>
                        )}

                        {footer}
                    </div>

                    {href && (
                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    )}
                </CardContent>
            )}
        </Card>
    );

    return href ? (
        <Link href={href} className="group block min-w-0">
            {content}
        </Link>
    ) : (
        <div className="min-w-0">{content}</div>
    );
}
