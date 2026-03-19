'use client'

import type { BottomSellerItem, CategoryRevenue } from '@/lib/shared/types'

import {
    TrendDownIcon,
    ChartBarIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from 'recharts'

import { ChartCard, ChartTooltip, formatCurrency, formatCompact, CATEGORY_COLORS } from '../shared'

interface BottomSellersChartProps {
    bottomSellers: BottomSellerItem[]
    categoryBreakdown: CategoryRevenue[]
}

export function BottomSellersChart({ bottomSellers, categoryBreakdown }: BottomSellersChartProps) {
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard title="Bottom 5 — Underperformers">
                {bottomSellers.length > 0 ? (
                    <ResponsiveContainer
                        className="[&_.recharts-surface]:outline-hidden"
                        width="100%"
                        height={Math.max(200, bottomSellers.length * 42)}
                    >
                        <BarChart
                            data={bottomSellers.map((item) => ({
                                name: item.variantName
                                    ? `${item.productName} (${item.variantName})`
                                    : item.productName,
                                shortName:
                                    item.productName.length > 18
                                        ? `${item.productName.slice(0, 18)}…`
                                        : item.productName,
                                quantity: item.quantity,
                                revenue: item.revenue,
                            }))}
                            layout="vertical"
                            margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--heroui-default-200))"
                                horizontal={false}
                            />
                            <XAxis
                                type="number"
                                tick={{ fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                className="fill-default-500"
                            />
                            <YAxis
                                type="category"
                                dataKey="shortName"
                                tick={{ fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                className="fill-default-500"
                                width={140}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const item = payload[0].payload
                                    return (
                                        <ChartTooltip
                                            active
                                            label={item.name}
                                            payload={[
                                                { name: 'Quantity', value: item.quantity, color: 'hsl(var(--heroui-warning))' },
                                                { name: 'Revenue', value: item.revenue, color: 'hsl(var(--heroui-danger))' },
                                            ]}
                                            formatter={(v) => {
                                                if (v === item.revenue) return formatCurrency(v)
                                                return v.toLocaleString()
                                            }}
                                        />
                                    )
                                }}
                                cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                            />
                            <Bar
                                dataKey="quantity"
                                fill="hsl(var(--heroui-warning))"
                                radius={[0, 6, 6, 0]}
                                animationDuration={1000}
                                animationEasing="ease"
                                barSize={20}
                                label={({ x, y, width, height, value }) => (
                                    <text
                                        x={(x as number) + (width as number) + 6}
                                        y={(y as number) + (height as number) / 2}
                                        fill="hsl(var(--heroui-default-500))"
                                        fontSize={11}
                                        dominantBaseline="middle"
                                        className="font-mono"
                                    >
                                        {(value as number).toLocaleString()}
                                    </text>
                                )}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-[200px] items-center justify-center text-default-400 text-small">
                        <div className="flex flex-col items-center gap-2">
                            <TrendDownIcon size={24} className="text-default-300" weight="duotone" />
                            <span>No underperformer data</span>
                        </div>
                    </div>
                )}
            </ChartCard>

            <ChartCard title="Category Revenue Breakdown">
                {categoryBreakdown.length > 0 ? (
                    <ResponsiveContainer
                        className="[&_.recharts-surface]:outline-hidden"
                        width="100%"
                        height={Math.max(200, categoryBreakdown.length * 42)}
                    >
                        <BarChart
                            data={categoryBreakdown.map((item, index) => ({
                                name: item.categoryName,
                                revenue: item.revenue,
                                orders: item.orderCount,
                                fill: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                            }))}
                            layout="vertical"
                            margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--heroui-default-200))"
                                horizontal={false}
                            />
                            <XAxis
                                type="number"
                                tick={{ fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                className="fill-default-500"
                                tickFormatter={formatCompact}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                tick={{ fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                className="fill-default-500"
                                width={110}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const item = payload[0].payload
                                    return (
                                        <ChartTooltip
                                            active
                                            label={item.name}
                                            payload={[
                                                { name: 'Revenue', value: item.revenue, color: item.fill },
                                                { name: 'Orders', value: item.orders, color: 'hsl(var(--heroui-default-500))' },
                                            ]}
                                            formatter={(v) => {
                                                if (v === item.revenue) return formatCurrency(v)
                                                return v.toLocaleString()
                                            }}
                                        />
                                    )
                                }}
                                cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                            />
                            <Bar
                                dataKey="revenue"
                                radius={[0, 6, 6, 0]}
                                animationDuration={1000}
                                animationEasing="ease"
                                barSize={22}
                                label={({ x, y, width, height, value }) => (
                                    <text
                                        x={(x as number) + (width as number) + 6}
                                        y={(y as number) + (height as number) / 2}
                                        fill="hsl(var(--heroui-default-500))"
                                        fontSize={11}
                                        dominantBaseline="middle"
                                        className="font-mono"
                                    >
                                        {formatCompact(value as number)}
                                    </text>
                                )}
                            >
                                {categoryBreakdown.map((_, index) => (
                                    <Cell
                                        key={`bar-${index}`}
                                        fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-[200px] items-center justify-center text-default-400 text-small">
                        <div className="flex flex-col items-center gap-2">
                            <ChartBarIcon size={24} className="text-default-300" weight="duotone" />
                            <span>No category data</span>
                        </div>
                    </div>
                )}
            </ChartCard>
        </div>
    )
}
