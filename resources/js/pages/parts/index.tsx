import ItemCard from '@/components/service-associated/item-card';
import { FolderOpen } from 'lucide-react';
import {
    edit as partEdit,
    destroy as partDestroy,
    create as partCreate,
    index as partIndex,
} from '@/routes/parts';
import type { Part } from '@/types';
import { useTranslation } from 'react-i18next';
import PartContent from '@/components/service-associated/cards/part-content';
import IndexPage from '@/components/index-page';

interface Props {
    parts: { data: Part[] };
    header: string;
    paragraph: string;
    filters: {
        search: string;
    };
    can: {
        create: boolean;
    };
}

export default function PartsIndex({
    parts,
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
            createUrl={can.create ? partCreate.url() : undefined}
            createLabel="listings.add_part"
            search={{
                value: filters.search,
                route: partIndex.url(),
            }}
        >
            {parts.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <FolderOpen className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'listings.no_parts',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_part_empty')}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {parts.data.map((part) => (
                        <li key={part.id}>
                            <ItemCard
                                editUrl={partEdit.url(part.id)}
                                deleteUrl={partDestroy.url(part.id)}
                                deleteName={part.name}
                                can={part.can}
                            >
                                <PartContent
                                    item={part}
                                    canUpdate={part.can.update}
                                />
                            </ItemCard>
                        </li>
                    ))}
                </ul>
            )}
        </IndexPage>
    );
}
