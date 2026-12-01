import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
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
    description?: string;
    href?: string;
    icon?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function DashboardSection({
    title,
    description,
    href,
    icon,
    action,
    children,
    className = '',
}: Props) {
    return (
        <Card className={`w-full ${className}`}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                    <CardTitle className="flex items-center gap-2">
                        {icon}
                        {title}
                    </CardTitle>

                    {description && (
                        <CardDescription>{description}</CardDescription>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {action}

                    {href && (
                        <Link
                            href={href}
                            aria-label={title}
                            className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowUpRight className="size-4" />
                        </Link>
                    )}
                </div>
            </CardHeader>

            <CardContent>{children}</CardContent>
        </Card>
    );
}
