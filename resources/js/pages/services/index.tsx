import ItemCard from '@/components/service-associated/item-card';
import { Button } from '@/components/ui/button';
import { Head, Link } from '@inertiajs/react';
import { FolderOpen, Plus } from 'lucide-react';
import {
    edit as serviceEdit,
    destroy as serviceDestroy,
} from '@/routes/services';
import type { Service } from '@/types/service';
import { useTranslation } from 'react-i18next';
import ServiceContent from '../../components/service-associated/cards/service-content';

interface Props {
    services: { data: Service[] };
    header: string;
    paragraph: string;
    can: {
        create: boolean;
    };
}

export default function ServicesIndex({
    services,
    header,
    paragraph,
    can,
}: Props) {
    const { t } = useTranslation();
    return (
        <>
            <Head title={t(header)} />

            <div className="space-y-8 p-6">
                <header className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {t(header)}
                        </h1>
                        <p className="text-muted-foreground">{t(paragraph)}</p>
                    </div>

                    {can.create && (
                        <Button size="lg" asChild>
                            <Link href="/services/create">
                                <Plus className="size-4" />
                                {t('listings.add_service')}
                            </Link>
                        </Button>
                    )}
                </header>

                {services.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                        <FolderOpen className="size-10 text-muted-foreground" />
                        <div className="space-y-1">
                            <h2 className="font-semibold">
                                {t('listings.no_services')}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_service_empty')}
                            </p>
                        </div>
                    </div>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {services.data.map((service) => (
                            <li key={service.id}>
                                <ItemCard
                                    editUrl={serviceEdit.url(service.id)}
                                    deleteUrl={serviceDestroy.url(service.id)}
                                    deleteName={service.name}
                                    can={service.can}
                                >
                                    <ServiceContent
                                        item={service}
                                        canUpdate={service.can.update}
                                    />
                                </ItemCard>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
