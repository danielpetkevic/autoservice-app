import { useState, type ReactNode } from 'react';
import { Link, router } from '@inertiajs/react';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardFooter } from '@/components/ui/card';
import { AnimatePresence, motion } from 'motion/react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface Props {
    children: ReactNode;
    details?: ReactNode;
    editUrl?: string;
    deleteUrl?: string;
    deleteName?: string;
    can?: {
        update: boolean;
        delete: boolean;
    };
}

export default function ItemCard({
    children,
    details,
    editUrl,
    deleteUrl,
    deleteName,
    can,
}: Props) {
    const { t } = useTranslation();

    const [expanded, setExpanded] = useState(false);

    const handleDelete = () => {
        if (!deleteUrl || !can?.delete) return;

        if (!window.confirm(t('common.delete_confirm', { name: deleteName })))
            return;

        router.delete(deleteUrl, {
            preserveScroll: true,
        });
    };

    const showEdit = can?.update && editUrl;
    const showDelete = can?.delete && deleteUrl;

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 transition-[transform,background-color,box-shadow,opacity] duration-200 hover:-translate-y-0.5 hover:bg-muted/25 hover:shadow-md">
            <div className="flex flex-1 flex-col">{children}</div>

            <AnimatePresence initial={false}>
                {details && expanded && (
                    <motion.div
                        key="details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                            duration: 0.3,
                            ease: 'easeInOut',
                        }}
                        className="overflow-hidden"
                    >
                        <div className="border-t px-5 py-4">{details}</div>
                    </motion.div>
                )}
            </AnimatePresence>

            {(showEdit || showDelete || details) && (
                <CardFooter className="mt-auto flex justify-end gap-2 p-5 pt-0">
                    {details && (
                        <div className="mt-auto">
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full cursor-pointer justify-center gap-2"
                                onClick={() => setExpanded((prev) => !prev)}
                                aria-expanded={expanded}
                            >
                                {t(
                                    expanded
                                        ? 'common.hide_details'
                                        : 'common.show_details',
                                )}

                                <motion.div
                                    animate={{ rotate: expanded ? 180 : 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <ChevronDown className="size-4" />
                                </motion.div>
                            </Button>
                        </div>
                    )}
                    {showEdit && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="icon-sm"
                                    asChild
                                >
                                    <Link
                                        href={editUrl}
                                        aria-label={t('common.edit')}
                                    >
                                        <Pencil className="size-4" />
                                    </Link>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('common.edit')}</TooltipContent>
                        </Tooltip>
                    )}

                    {showDelete && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="destructive"
                                    size="icon-sm"
                                    onClick={handleDelete}
                                    aria-label={t('common.delete')}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                {t('common.delete')}
                            </TooltipContent>
                        </Tooltip>
                    )}
                </CardFooter>
            )}
        </Card>
    );
}
