'use client'

import type { SalesReportResponse } from '@/lib/shared/types'

import { Card } from '@heroui/card'
import { Chip } from '@heroui/chip'
import { Spinner } from '@heroui/spinner'
import {
    CurrencyDollarIcon,
    ShoppingCartIcon,
    ChartBarIcon,
    CreditCardIcon,
    ClockIcon,
    ForkKnifeIcon,
    PackageIcon,
    TruckIcon,
    TrendUpIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
} from 'recharts'

import { ORDER_TYPE_LABELS } from '@/lib/shared/constants/order.constants'
import { PAYMENT_METHOD_LABELS } from '@/lib/shared/constants/expense.constants'

// ── Formatters ─────────────────────────────────────────────────────

const formatCurrency = (value: number) =>
    `₨ ${value.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatCompact = (value: number) => {
    if (value >= 1_000_000) return `₨ ${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `₨ ${(value / 1_000).toFixed(1)}K`
    return `₨ ${value}`
}

const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour === 12) return '12 PM'
    return hour < 12 ? `${hour} AM` : `${hour - 12} PM`
}

// ── Chart colors using HeroUI design tokens ────────────────────────

const ORDER_TYPE_COLORS = [
    'hsl(var(--heroui-primary))',
    'hsl(var(--heroui-secondary))',
    'hsl(var(--heroui-warning))',
]

const PAYMENT_COLORS: Record<string, string> = {
    CASH: 'hsl(var(--heroui-success))',
    CARD: 'hsl(var(--heroui-primary))',
    BANK_TRANSFER: 'hsl(var(--heroui-secondary))',
    DIGITAL_WALLET: 'hsl(var(--heroui-warning))',
}

const ORDER_TYPE_ICONS: Record<string, React.ReactNode> = {
    DINE_IN: <ForkKnifeIcon size={16} weight="duotone" />,
    TAKEAWAY: <PackageIcon size={16} weight="duotone" />,
    DELIVERY: <TruckIcon size={16} weight="duotone" />,
}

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

// ── KPI Card (Kpi Stat 1 inspired) ────────────────────────────────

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

function ChartCard({ title, children, className }: {
    title: string
    children: React.ReactNode
    className?: string
}) {
    return (
        <Card className={`dark:border-default-100 border border-transparent p-4 ${className ?? ''}`}>
            <h3 className="text-small text-default-500 mb-3 font-medium">{title}</h3>
            {children}
        </Card>
    )
}

// ── Main component ─────────────────────────────────────────────────

interface SalesReportProps {
    data?: SalesReportResponse
    isLoading: boolean
}

export function SalesReport({ data, isLoading }: SalesReportProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading sales data..." variant="wave" />
            </div>
        )
    }

    if (!data || data.kpis.totalOrders === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <ChartBarIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No data available</p>
                    <p className="text-default-400 text-small">
                        There are no orders for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { kpis, revenueTrend, ordersByType, paymentBreakdown, peakHours } = data

    return (
        <div className="space-y-5">
            {/* KPI Cards Row */}
            <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    title="Total Revenue"
                    value={formatCurrency(kpis.totalRevenue)}
                    icon={<CurrencyDollarIcon size={20} className="text-success" weight="duotone" />}
                />
                <KpiCard
                    title="Total Orders"
                    value={kpis.totalOrders.toLocaleString()}
                    icon={<ShoppingCartIcon size={20} className="text-primary" weight="duotone" />}
                />
                <KpiCard
                    title="Avg. Order Value"
                    value={formatCurrency(kpis.averageOrderValue)}
                    icon={<TrendUpIcon size={20} className="text-warning" weight="duotone" />}
                />
                <KpiCard
                    title="Top Payment"
                    value={kpis.topPaymentMethod
                        ? `${PAYMENT_METHOD_LABELS[kpis.topPaymentMethod.method] ?? kpis.topPaymentMethod.method}`
                        : 'N/A'}
                    icon={<CreditCardIcon size={20} className="text-secondary" weight="duotone" />}
                />
            </dl>

            {/* Revenue Trend + Orders by Type */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <ChartCard title="Revenue Trend" className="lg:col-span-2">
                    {revenueTrend.length > 0 ? (
                        <ResponsiveContainer
                            className="[&_.recharts-surface]:outline-hidden"
                            width="100%"
                            height={280}
                        >
                            <AreaChart data={revenueTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="hsl(var(--heroui-primary))" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="hsl(var(--heroui-primary))" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(var(--heroui-default-200))"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                    tickFormatter={(val) => {
                                        const d = new Date(val + 'T00:00:00')
                                        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                    }}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                    tickFormatter={(val) => formatCompact(val)}
                                />
                                <Tooltip
                                    content={({ active, payload, label }) => (
                                        <ChartTooltip
                                            active={active}
                                            label={label ? new Date(label + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                                            payload={payload?.map((p) => ({
                                                name: p.dataKey === 'revenue' ? 'Revenue' : 'Orders',
                                                value: p.value as number,
                                                color: 'hsl(var(--heroui-primary))',
                                            }))}
                                        />
                                    )}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="hsl(var(--heroui-primary))"
                                    strokeWidth={2}
                                    fill="url(#revenueGradient)"
                                    animationDuration={1000}
                                    animationEasing="ease"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            No trend data
                        </div>
                    )}
                </ChartCard>

                <ChartCard title="Orders by Type">
                    {ordersByType.length > 0 ? (
                        <div className="flex h-full flex-col items-center gap-4">
                            <ResponsiveContainer
                                className="[&_.recharts-surface]:outline-hidden"
                                width="100%"
                                height={180}
                            >
                                <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                                    <Tooltip
                                        content={({ active, payload }) => (
                                            <ChartTooltip
                                                active={active}
                                                payload={payload?.map((p) => ({
                                                    name: ORDER_TYPE_LABELS[p.name as keyof typeof ORDER_TYPE_LABELS] ?? p.name,
                                                    value: p.value as number,
                                                    color: p.payload.fill,
                                                }))}
                                                formatter={(v) => `${v} orders`}
                                            />
                                        )}
                                        cursor={false}
                                    />
                                    <Pie
                                        data={ordersByType.map((item) => ({
                                            name: item.type,
                                            value: item.count,
                                        }))}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius="60%"
                                        paddingAngle={3}
                                        strokeWidth={0}
                                        animationDuration={1000}
                                        animationEasing="ease"
                                    >
                                        {ordersByType.map((_, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={ORDER_TYPE_COLORS[index % ORDER_TYPE_COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="text-tiny text-default-500 flex w-full flex-col gap-3 px-2">
                                {ordersByType.map((item, index) => {
                                    const total = ordersByType.reduce((s, i) => s + i.count, 0)
                                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0

                                    return (
                                        <div key={item.type} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full"
                                                    style={{ backgroundColor: ORDER_TYPE_COLORS[index % ORDER_TYPE_COLORS.length] }}
                                                />
                                                <span className="flex items-center gap-1.5">
                                                    {ORDER_TYPE_ICONS[item.type]}
                                                    {ORDER_TYPE_LABELS[item.type] ?? item.type}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-default-700 font-mono font-medium">
                                                    {item.count}
                                                </span>
                                                <Chip size="sm" variant="flat" radius="sm" classNames={{ content: 'text-[0.6rem] font-medium' }}>
                                                    {pct}%
                                                </Chip>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            No type data
                        </div>
                    )}
                </ChartCard>
            </div>

            {/* Payment Breakdown + Peak Hours */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <ChartCard title="Payment Methods">
                    {paymentBreakdown.length > 0 ? (
                        <ResponsiveContainer
                            className="[&_.recharts-surface]:outline-hidden"
                            width="100%"
                            height={280}
                        >
                            <BarChart
                                data={paymentBreakdown.map((item) => ({
                                    name: PAYMENT_METHOD_LABELS[item.method] ?? item.method,
                                    total: item.total,
                                    count: item.count,
                                    method: item.method,
                                }))}
                                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(var(--heroui-default-200))"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                    tickFormatter={formatCompact}
                                />
                                <Tooltip
                                    content={({ active, payload }) => (
                                        <ChartTooltip
                                            active={active}
                                            payload={payload?.map((p) => ({
                                                name: String(p.payload?.name ?? ''),
                                                value: p.value as number,
                                                color: PAYMENT_COLORS[p.payload?.method] ?? 'hsl(var(--heroui-default))',
                                            }))}
                                        />
                                    )}
                                    cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                                />
                                <Bar
                                    dataKey="total"
                                    radius={[6, 6, 0, 0]}
                                    animationDuration={1000}
                                    animationEasing="ease"
                                >
                                    {paymentBreakdown.map((item) => (
                                        <Cell
                                            key={item.method}
                                            fill={PAYMENT_COLORS[item.method] ?? 'hsl(var(--heroui-default))'}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            No payment data
                        </div>
                    )}
                </ChartCard>

                <ChartCard title="Peak Hours">
                    {peakHours.length > 0 ? (
                        <ResponsiveContainer
                            className="[&_.recharts-surface]:outline-hidden"
                            width="100%"
                            height={280}
                        >
                            <BarChart
                                data={peakHours}
                                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(var(--heroui-default-200))"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="hour"
                                    tick={{ fontSize: 10 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                    tickFormatter={formatHour}
                                    interval={1}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                />
                                <Tooltip
                                    content={({ active, payload, label }) => (
                                        <ChartTooltip
                                            active={active}
                                            label={typeof label === 'number' ? formatHour(label) : label}
                                            payload={payload?.map((p) => ({
                                                name: 'Orders',
                                                value: p.value as number,
                                                color: 'hsl(var(--heroui-primary))',
                                            }))}
                                            formatter={(v) => `${v}`}
                                        />
                                    )}
                                    cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                                />
                                <Bar
                                    dataKey="orders"
                                    fill="hsl(var(--heroui-primary))"
                                    radius={[4, 4, 0, 0]}
                                    animationDuration={1000}
                                    animationEasing="ease"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                            <div className="flex flex-col items-center gap-2">
                                <ClockIcon size={24} className="text-default-300" weight="duotone" />
                                <span>No peak hour data</span>
                            </div>
                        </div>
                    )}
                </ChartCard>
            </div>
        </div>
    )
}