import { router, Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './ui/select';

interface SearchOptions {
    value: string;
    route: string;
    placeholder?: string;
}

interface StatusOptions {
    value?: string;
    options: Record<string, string>;
}

interface IndexPageProps {
    title: string;
    description: string;
    createUrl?: string;
    createLabel?: string;
    search?: SearchOptions;
    statusClasses?: Record<string, string>;
    status?: StatusOptions;
    children: ReactNode;
}

export default function IndexPage({
    title,
    description,
    createUrl,
    createLabel,
    search,
    statusClasses,
    status,
    children,
}: IndexPageProps) {
    const { t } = useTranslation();
    const [searchValue, setSearchValue] = useState(search?.value ?? '');
    const lastRequestedSearch = useRef((search?.value ?? '').trim());
    const searchRoute = search?.route;
    const searchPlaceholder = search?.placeholder ?? t('placeholders.search');

    useEffect(() => {
        if (!searchRoute) {
            return;
        }

        const query = searchValue.trim();

        if (query === lastRequestedSearch.current) {
            return;
        }

        const timeout = window.setTimeout(() => {
            const currentUrl = new URL(window.location.href);
            const destination = new URL(searchRoute, currentUrl.origin);
            const queryParameters = new URLSearchParams(currentUrl.search);

            destination.searchParams.forEach((value, key) => {
                if (!queryParameters.has(key)) {
                    queryParameters.append(key, value);
                }
            });

            queryParameters.delete('page');

            if (query) {
                queryParameters.set('search', query);
            } else {
                queryParameters.delete('search');
            }

            const queryString = queryParameters.toString();
            const url = `${destination.pathname}${queryString ? `?${queryString}` : ''}${destination.hash}`;

            lastRequestedSearch.current = query;

            router.get(
                url,
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                },
            );
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [searchRoute, searchValue]);

    useEffect(() => {
        if (!searchRoute) {
            return;
        }

        const syncSearchFromUrl = () => {
            const value =
                new URLSearchParams(window.location.search).get('search') ?? '';

            lastRequestedSearch.current = value.trim();
            setSearchValue(value);
        };

        window.addEventListener('popstate', syncSearchFromUrl);

        return () => window.removeEventListener('popstate', syncSearchFromUrl);
    }, [searchRoute]);

    const handleStatusChange = (value: string) => {
        const params = new URLSearchParams(window.location.search);

        if (value === 'all') {
            params.delete('status');
        } else {
            params.set('status', value);
        }

        params.delete('page');

        router.get(window.location.pathname, Object.fromEntries(params), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title={t(title)} />

            <div className="space-y-8 p-6">
                <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {t(title)}
                        </h1>
                        <p className="text-muted-foreground">
                            {t(description)}
                        </p>
                    </div>

                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                        {statusClasses && status && (
                            <Select
                                value={status.value || 'all'}
                                onValueChange={handleStatusChange}
                            >
                                <SelectTrigger className="w-45">
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="all">
                                        {t('common.all_statuses')}
                                    </SelectItem>

                                    {Object.entries(status.options).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        )}
                        {search && (
                            <div className="relative w-full sm:w-72">
                                <Search
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    type="text"
                                    aria-label={searchPlaceholder}
                                    placeholder={searchPlaceholder}
                                    value={searchValue}
                                    onChange={(event) =>
                                        setSearchValue(event.target.value)
                                    }
                                    className="h-9 rounded-xl pr-9 pl-9"
                                />
                                {searchValue.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={t('fields.clear_search')}
                                        onClick={() => setSearchValue('')}
                                        className="absolute top-1/2 right-1 -translate-y-1/2"
                                    >
                                        <X aria-hidden="true" />
                                    </Button>
                                )}
                            </div>
                        )}

                        {createUrl && createLabel && (
                            <Button
                                size="lg"
                                asChild
                                className="w-full sm:w-auto"
                            >
                                <Link href={createUrl}>
                                    <Plus
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {t(createLabel)}
                                </Link>
                            </Button>
                        )}
                    </div>
                </header>

                {children}
            </div>
        </>
    );
}
