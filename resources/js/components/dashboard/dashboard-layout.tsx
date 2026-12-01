import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}

export default function DashboardLayout({
    title,
    description,
    actions,
    children,
}: Props) {
    return (
        <>
            <Head title={title} />

            <div className="space-y-8 p-6">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {title}
                        </h1>

                        {description && (
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>

                    {actions}
                </header>

                {children}
            </div>
        </>
    );
}
