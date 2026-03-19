'use client'

import type { ProductReportResponse } from '@/lib/shared/types'

import { useState } from 'react'
import { Card } from '@heroui/card'
import { Chip } from '@heroui/chip'
import { Spinner } from '@heroui/spinner'
import { ButtonGroup, Button } from '@heroui/button'
import {
    PackageIcon,
    GridFourIcon,
    StackIcon,
    TagIcon,
    ShoppingBagIcon,
    ChartBarIcon,
    TrendDownIcon,
    PercentIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    RadialBarChart,
    RadialBar,
    Cell,
} from 'recharts'

// ── Formatters ─────────────────────────────────────────────────────

const formatCurrency = (value: number) =>
    `₨ ${value.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatCompact = (value: number) => {
    if (value >= 1_000_000) return `₨ ${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `₨ ${(value / 1_000).toFixed(1)}K`
    return `₨ ${value}`
}

// ── Chart colors ───────────────────────────────────────────────────

const CATEGORY_COLORS = [
    'hsl(var(--heroui-primary))',
    'hsl(var(--heroui-secondary))',
    'hsl(var(--heroui-success))',
    'hsl(var(--heroui-warning))',
    'hsl(var(--heroui-danger))',
    'hsl(212, 72%, 59%)',
    'hsl(280, 65%, 60%)',
    'hsl(160, 60%, 45%)',
    'hsl(35, 85%, 55%)',
    'hsl(340, 70%, 55%)',
]

// ── Custom Tooltip ─────────────────────────────────────────────────

function ChartTooltip({ active, payload, label, formatter }: {
    active?: boolean
    payload?: Array<{ name: string; value: number; color: string }>
    label?: string
    formatter?: (value: number) => string
}) {
    if (!active || !payload?.length) return null
    const fmt = formatter ?? formatCurrency

    return (
        <div className="rounded-medium bg-background border-default-200 flex flex-col gap-1 border px-3 py-2 shadow-small">
            {label && <span className="text-default-500 text-tiny font-medium">{label}</span>}
            {payload.map((entry, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span
                        className="h-2 w-2 flex-none rounded-full"
                        style={{ backgroundColor: entry.color }}
                    />
                    <div className="text-default-700 flex w-full items-center justify-between gap-x-2 text-xs">
                        <span className="text-default-500">{entry.name}</span>
                        <span className="text-default-700 font-mono font-medium">
                            {fmt(entry.value)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}

// ── KPI Card ───────────────────────────────────────────────────────

function KpiCard({ title, value, icon }: {
    title: string
    value: string
    icon: React.ReactNode
}) {
    return (
        <Card className="dark:border-default-100 border border-transparent">
            <div className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-default-100">
                    {icon}
                </div>
                <div className="flex flex-col gap-y-1">
                    <dt className="text-small text-default-500 font-medium">{title}</dt>
                    <dd className="text-default-700 text-2xl font-semibold">{value}</dd>
                </div>
            </div>
        </Card>
    )
}

// ── Chart Card wrapper ─────────────────────────────────────────────

function ChartCard({ title, children, className, actions }: {
    title: string
    children: React.ReactNode
    className?: string
    actions?: React.ReactNode
}) {
    return (
        <Card className={`dark:border-default-100 border border-transparent p-4 ${className ?? ''}`}>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-small text-default-500 font-medium">{title}</h3>
                {actions}
            </div>
            {children}
        </Card>
    )
}

// ── Main component ─────────────────────────────────────────────────

type RankMode = 'quantity' | 'revenue'

interface ProductReportProps {
    data?: ProductReportResponse
    isLoading: boolean
}

export function ProductReport({ data, isLoading }: ProductReportProps) {
    const [rankMode, setRankMode] = useState<RankMode>('quantity')

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading product data..." variant="wave" />
            </div>
        )
    }

    if (!data || (data.topSellers.length === 0 && data.categoryBreakdown.length === 0)) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <ShoppingBagIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No product data available</p>
                    <p className="text-default-400 text-small">
                        There are no orders with product data for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { kpis, topSellers, bottomSellers, categoryBreakdown } = data

    // Sort top sellers by selected mode
    const sortedTopSellers = [...topSellers].sort((a, b) =>
        rankMode === 'quantity' ? b.quantity - a.quantity : b.revenue - a.revenue,
    )

    // Prepare bar chart data
    const topSellersChartData = sortedTopSellers.map((item) => ({
        name: item.variantName
            ? `${item.productName} (${item.variantName})`
            : item.productName,
        shortName: item.productName.length > 18
            ? `${item.productName.slice(0, 18)}…`
            : item.productName,
        quantity: item.quantity,
        revenue: item.revenue,
        marginPercent: item.marginPercent,
    }))

    const maxValue = rankMode === 'quantity'
        ? Math.max(...sortedTopSellers.map(s => s.quantity), 1)
        : Math.max(...sortedTopSellers.map(s => s.revenue), 1)

    return (
        <div className="space-y-5">
            {/* KPI Cards Row */}
            <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    title="Total Items Sold"
                    value={kpis.totalItemsSold.toLocaleString()}
                    icon={<PackageIcon size={20} className="text-primary" weight="duotone" />}
                />
                <KpiCard
                    title="Unique Products"
                    value={kpis.uniqueProductsSold.toLocaleString()}
                    icon={<GridFourIcon size={20} className="text-secondary" weight="duotone" />}
                />
                <KpiCard
                    title="Avg Items / Order"
                    value={kpis.avgItemsPerOrder.toFixed(1)}
                    icon={<StackIcon size={20} className="text-warning" weight="duotone" />}
                />
                <KpiCard
                    title="Top Category"
                    value={kpis.topCategory?.name ?? 'N/A'}
                    icon={<TagIcon size={20} className="text-success" weight="duotone" />}
                />
            </dl>

            {/* Top 10 Sellers + Category Donut */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <ChartCard
                    title="Top 10 Sellers"
                    className="lg:col-span-2"
                    actions={
                        <ButtonGroup size="sm" variant="flat" radius="lg">
                            <Button
                                onPress={() => setRankMode('quantity')}
                                color={rankMode === 'quantity' ? 'primary' : 'default'}
                                className={rankMode === 'quantity' ? '' : 'text-default-500'}
                            >
                                By Quantity
                            </Button>
                            <Button
                                onPress={() => setRankMode('revenue')}
                                color={rankMode === 'revenue' ? 'primary' : 'default'}
                                className={rankMode === 'revenue' ? '' : 'text-default-500'}
                            >
                                By Revenue
                            </Button>
                        </ButtonGroup>
                    }
                >
                    {topSellersChartData.length > 0 ? (
                        <ResponsiveContainer
                            className="[&_.recharts-surface]:outline-hidden"
                            width="100%"
                            height={Math.max(280, topSellersChartData.length * 38)}
                        >
                            <BarChart
                                data={topSellersChartData}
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
                                    tickFormatter={(val) =>
                                        rankMode === 'revenue' ? formatCompact(val) : val.toLocaleString()
                                    }
                                    domain={[0, maxValue * 1.1]}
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
                                        const entries = [
                                            {
                                                name: 'Quantity',
                                                value: item.quantity,
                                                color: 'hsl(var(--heroui-primary))',
                                            },
                                            {
                                                name: 'Revenue',
                                                value: item.revenue,
                                                color: 'hsl(var(--heroui-success))',
                                            },
                                        ]
                                        if (item.marginPercent != null) {
                                            entries.push({
                                                name: 'Margin',
                                                value: item.marginPercent,
                                                color: 'hsl(var(--heroui-warning))',
                                            })
                                        }
                                        return (
                                            <ChartTooltip
                                                active
                                                label={item.name}
                                                payload={entries}
                                                formatter={(v) => {
                                                    const entry = entries.find(e => e.value === v)
                                                    if (entry?.name === 'Revenue') return formatCurrency(v)
                                                    if (entry?.name === 'Margin') return `${v.toFixed(1)}%`
                                                    return v.toLocaleString()
                                                }}
                                            />
                                        )
                                    }}
                                    cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                                />
                                <Bar
                                    dataKey={rankMode}
                                    fill="hsl(var(--heroui-primary))"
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
                                            {rankMode === 'revenue'
                                                ? formatCompact(value as number)
                                                : (value as number).toLocaleString()}
                                        </text>
                                    )}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            No seller data
                        </div>
                    )}

                    {/* Margin badges below chart */}
                    {sortedTopSellers.some(s => s.marginPercent != null) && (
                        <div className="mt-3 flex flex-wrap gap-2 border-t border-default-100 pt-3">
                            <span className="text-tiny text-default-400 flex items-center gap-1">
                                <PercentIcon size={12} weight="bold" /> Margins:
                            </span>
                            {sortedTopSellers
                                .filter(s => s.marginPercent != null)
                                .slice(0, 5)
                                .map((s) => (
                                    <Chip
                                        key={`${s.productName}-${s.variantName}`}
                                        size="sm"
                                        variant="flat"
                                        color={
                                            s.marginPercent! >= 50
                                                ? 'success'
                                                : s.marginPercent! >= 25
                                                    ? 'warning'
                                                    : 'danger'
                                        }
                                        classNames={{ content: 'text-[0.6rem] font-medium' }}
                                    >
                                        {s.productName.slice(0, 12)}: {s.marginPercent!.toFixed(1)}%
                                    </Chip>
                                ))}
                        </div>
                    )}
                </ChartCard>

                {/* Category Rings */}
                <ChartCard title="Category Revenue">
                    {categoryBreakdown.length > 0 ? (
                        <div className="flex h-full flex-col items-center gap-4">
                            <ResponsiveContainer
                                className="[&_.recharts-surface]:outline-hidden"
                                width="100%"
                                height={200}
                            >
                                <RadialBarChart
                                    innerRadius="20%"
                                    outerRadius="90%"
                                    data={categoryBreakdown.map((item, index) => ({
                                        name: item.categoryName,
                                        value: item.percentage,
                                        revenue: item.revenue,
                                        fill: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                                    })).reverse()}
                                    startAngle={90}
                                    endAngle={-270}
                                    barSize={10}
                                >
                                    <RadialBar
                                        background={{ fill: 'hsl(var(--heroui-default-100))' }}
                                        dataKey="value"
                                        cornerRadius={5}
                                        animationDuration={1000}
                                        animationEasing="ease"
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null
                                            const d = payload[0].payload
                                            return (
                                                <ChartTooltip
                                                    active={active}
                                                    payload={[{
                                                        name: d.name,
                                                        value: d.revenue,
                                                        color: d.fill,
                                                    }]}
                                                />
                                            )
                                        }}
                                        cursor={false}
                                    />
                                </RadialBarChart>
                            </ResponsiveContainer>

                            <div className="text-tiny text-default-500 flex w-full flex-col gap-3 px-2">
                                {categoryBreakdown.map((item, index) => (
                                    <div key={item.categoryName} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="h-2.5 w-2.5 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                                                }}
                                            />
                                            <span>{item.categoryName}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-default-700 font-mono font-medium">
                                                {formatCompact(item.revenue)}
                                            </span>
                                            <Chip
                                                size="sm"
                                                variant="flat"
                                                radius="sm"
                                                classNames={{ content: 'text-[0.6rem] font-medium' }}
                                            >
                                                {item.percentage.toFixed(1)}%
                                            </Chip>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            No category data
                        </div>
                    )}
                </ChartCard>
            </div>

            {/* Bottom 5 Underperformers + Category Breakdown Bar */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Bottom 5 */}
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

                {/* Category Breakdown Bar */}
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
        </div>
    )
}
