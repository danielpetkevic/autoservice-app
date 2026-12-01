import { useTranslation } from 'react-i18next';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import DashboardSection from '@/components/dashboard/dashboard-section';

export interface RevenueData {
    month: string;
    revenue: number;
}

interface Props {
    data: RevenueData[];
}

export default function RevenueChart({ data }: Props) {
    const { t, i18n } = useTranslation();

    const currency = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'EUR',
    });

    const compactCurrency = new Intl.NumberFormat(i18n.language, {
        notation: 'compact',
        maximumFractionDigits: 1,
    });

    const monthFormatter = new Intl.DateTimeFormat(i18n.language, {
        month: 'short',
    });

    const formatMonth = (month: string) =>
        monthFormatter.format(new Date(`${month}-01T12:00:00`));

    const chartConfig = {
        revenue: {
            label: t('dashboard.revenue'),
            color: 'var(--chart-1)',
        },
    } satisfies ChartConfig;

    return (
        <DashboardSection
            title={t('dashboard.revenue_overview')}
            description={t('dashboard.revenue_description')}
        >
            <ChartContainer config={chartConfig} className="h-75 w-full">
                <AreaChart
                    accessibilityLayer
                    data={data}
                    margin={{
                        top: 10,
                        right: 12,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient
                            id="revenueGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="5%"
                                stopColor="var(--color-revenue)"
                                stopOpacity={0.35}
                            />
                            <stop
                                offset="95%"
                                stopColor="var(--color-revenue)"
                                stopOpacity={0.02}
                            />
                        </linearGradient>
                    </defs>

                    <CartesianGrid vertical={false} strokeDasharray="3 3" />

                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        tickFormatter={formatMonth}
                    />

                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        width={52}
                        tickFormatter={(value: number) =>
                            `€${compactCurrency.format(value)}`
                        }
                    />

                    <ChartTooltip
                        content={
                            <ChartTooltipContent
                                labelFormatter={(value) =>
                                    formatMonth(String(value))
                                }
                                formatter={(value) =>
                                    currency.format(Number(value))
                                }
                            />
                        }
                    />

                    <Area
                        dataKey="revenue"
                        type="monotone"
                        fill="url(#revenueGradient)"
                        fillOpacity={1}
                        stroke="var(--color-revenue)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 5 }}
                    />
                </AreaChart>
            </ChartContainer>
        </DashboardSection>
    );
}
