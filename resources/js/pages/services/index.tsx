import ItemCard from '@/components/service-associated/item-card';
import { FolderOpen } from 'lucide-react';
import {
    edit as serviceEdit,
    destroy as serviceDestroy,
    create as serviceCreate,
    index as serviceIndex,
} from '@/routes/services';
import type { Service } from '@/types/service';
import { useTranslation } from 'react-i18next';
import ServiceContent from '../../components/service-associated/cards/service-content';
import IndexPage from '@/components/index-page';

interface Props {
    services: { data: Service[] };
    header: string;
    paragraph: string;
    filters: {
        search: string;
    };
    can: {
        create: boolean;
    };
}

export default function ServicesIndex({
    services,
    header,
    paragraph,
    filters,
    can,
}: Props) {
    const { t } = useTranslation();
    return (
        <IndexPage
            title={header}
            description={paragraph}
            createUrl={can.create ? serviceCreate.url() : undefined}
            createLabel="listings.add_service"
            search={{
                value: filters.search,
                route: serviceIndex.url(),
            }}
        >
            {services.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <FolderOpen className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'listings.no_services',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_service_empty')}
                            </p>
                        )}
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
        </IndexPage>
    );
}
