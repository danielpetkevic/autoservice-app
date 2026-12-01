import ItemCard from '@/components/service-associated/item-card';
import { FolderOpen } from 'lucide-react';
import {
    edit as serviceCategoryEdit,
    destroy as serviceCategoryDestroy,
    create as serviceCategoryCreate,
    index as serviceCategoryIndex,
} from '@/routes/service_categories';
import type { ServiceCategory } from '@/types';
import { useTranslation } from 'react-i18next';
import CategoryContent from '@/components/service-associated/cards/category-content';
import IndexPage from '@/components/index-page';

interface Props {
    categories: {
        data: ServiceCategory[];
    };
    header: string;
    paragraph: string;
    filters: {
        search: string;
    };
    can: {
        create: boolean;
    };
}

export default function ServiceCategoriesIndex({
    categories,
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
            createUrl={can.create ? serviceCategoryCreate.url() : undefined}
            createLabel="listings.add_category"
            search={{
                value: filters.search,
                route: serviceCategoryIndex.url(),
            }}
        >
            {categories.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
                    <FolderOpen className="size-10 text-muted-foreground" />
                    <div className="space-y-1">
                        <h2 className="font-semibold">
                            {t(
                                filters.search
                                    ? 'listings.no_search_results'
                                    : 'listings.no_categories',
                            )}
                        </h2>
                        {!filters.search && (
                            <p className="text-sm text-muted-foreground">
                                {t('listings.create_category_empty')}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {categories.data.map((category) => (
                        <li key={category.id}>
                            <ItemCard
                                editUrl={serviceCategoryEdit.url(category.id)}
                                deleteUrl={serviceCategoryDestroy.url(
                                    category.id,
                                )}
                                deleteName={category.name}
                                can={category.can}
                            >
                                <CategoryContent item={category} />
                            </ItemCard>
                        </li>
                    ))}
                </ul>
            )}
        </IndexPage>
    );
}
