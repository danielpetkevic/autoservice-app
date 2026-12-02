import { Link, usePage } from '@inertiajs/react';
import {
    Calendar,
    FolderGit2,
    ChartColumn,
    Car,
    FolderOpen,
    Wrench,
    Package,
    Engine,
    CreditCard,
} from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as vehicles } from '@/routes/vehicles';
import { index as serviceCategories } from '@/routes/service_categories';
import { index as parts } from '@/routes/parts';
import { index as services } from '@/routes/services';
import { index as appointments } from '@/routes/appointments';
import { index as repairOrders } from '@/routes/repair_orders';
import { index as payments } from '@/routes/payments';
import type { NavItem } from '@/types';
import { useTranslation } from 'react-i18next';

type SidebarItem = NavItem & {
    permission?: string;
};

type SidebarGroup = {
    title: string;
    items: SidebarItem[];
};

type AuthProps = {
    auth: {
        permissions: string[];
    };
};

export function AppSidebar() {
    const { auth } = usePage<AuthProps>().props;
    const { t } = useTranslation();

    const navGroups: SidebarGroup[] = [
        {
            title: t('navigation.overview'),
            items: [
                {
                    title: t('navigation.dashboard'),
                    href: dashboard(),
                    icon: ChartColumn,
                },
                {
                    title: t('navigation.vehicles'),
                    href: vehicles(),
                    icon: Car,
                    permission: 'vehicles.view',
                },
            ],
        },
        {
            title: t('navigation.service_operations'),
            items: [
                {
                    title: t('navigation.appointments'),
                    href: appointments(),
                    icon: Calendar,
                    permission: 'appointments.view',
                },
                {
                    title: t('navigation.repair_orders'),
                    href: repairOrders(),
                    icon: Engine,
                    permission: 'repair_orders.view',
                },
                {
                    title: t('navigation.payments'),
                    href: payments(),
                    icon: CreditCard,
                    permission: 'payments.view',
                },
            ],
        },
        {
            title: t('navigation.catalog'),
            items: [
                {
                    title: t('navigation.services'),
                    href: services(),
                    icon: Wrench,
                    permission: 'services.update',
                },
                {
                    title: t('navigation.service_categories'),
                    href: serviceCategories(),
                    icon: FolderOpen,
                    permission: 'service_categories.manage',
                },
                {
                    title: t('navigation.parts'),
                    href: parts(),
                    icon: Package,
                    permission: 'parts.view',
                },
            ],
        },
    ];

    const visibleNavGroups = navGroups
        .map((group) => ({
            ...group,
            items: group.items.filter(
                (item) =>
                    !item.permission ||
                    auth.permissions.includes(item.permission),
            ),
        }))
        .filter((group) => group.items.length > 0);

    const footerNavItems: NavItem[] = [
        {
            title: t('common.repository'),
            href: 'https://github.com/danielpetkevic/autoservice-app',
            icon: FolderGit2,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" className="gap-0" asChild>
                            <Link
                                href={dashboard()}
                                prefetch
                                className="text-xl font-semibold tracking-tight"
                            >
                                AutoService
                                <span className="text-xl text-primary">.</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={visibleNavGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
