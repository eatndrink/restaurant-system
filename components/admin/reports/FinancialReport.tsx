'use client'

import type { FinancialReportResponse, ReportPeriod, SparkDataPoint } from '@/lib/shared/types'

import { Card } from '@heroui/card'
import { Chip } from '@heroui/chip'
import { Spinner } from '@heroui/spinner'
import {
    CurrencyDollarIcon,
    TrendUpIcon,
    TrendDownIcon,
    ChartBarIcon,
    ReceiptIcon,
    ScalesIcon,
    ChartPieIcon,
    WalletIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    RadialBarChart,
    RadialBar,
} from 'recharts'

// ── Formatters ─────────────────────────────────────────────────────

const formatCurrency = (value: number) =>
    `₨ ${value.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatCompact = (value: number) => {
    const abs = Math.abs(value)
    const sign = value < 0 ? '-' : ''
    if (abs >= 1_000_000) return `${sign}₨ ${(abs / 1_000_000).toFixed(1)}M`
    if (abs >= 1_000) return `${sign}₨ ${(abs / 1_000).toFixed(1)}K`
    return `${sign}₨ ${abs}`
}

const formatDate = (val: string) => {
    const d = new Date(val + 'T00:00:00')
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Chart colors ───────────────────────────────────────────────────

const INCOME_COLOR = 'hsl(var(--heroui-success))'
const EXPENSE_COLOR = 'hsl(var(--heroui-danger))'
const NET_COLOR = 'hsl(var(--heroui-primary))'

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

// ── Mini Sparkline Bar (interactive Recharts BarChart) ──────────────

function SparkBarTooltip({ active, payload, color }: {
    active?: boolean
    payload?: Array<{ payload: SparkDataPoint }>
    color: string
}) {
    if (!active || !payload?.length) return null
    const point = payload[0].payload
    return (
        <div className="rounded-medium bg-background border-default-200 flex items-center gap-1.5 border px-2 py-1 shadow-small">
            <span className="h-2 w-2 flex-none rounded-full" style={{ backgroundColor: color }} />
            <span className="text-default-500 text-[0.65rem]">{point.label}</span>
            <span className="text-default-700 font-mono text-[0.65rem] font-semibold">
                {formatCompact(point.value)}
            </span>
        </div>
    )
}

function SparkBars({ data, color }: { data: SparkDataPoint[]; color: string }) {
    if (data.length < 2) return null

    return (
        <div className="h-10 w-[90px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--heroui-default-100))', radius: 3 }}
                        content={<SparkBarTooltip color={color} />}
                    />
                    <Bar
                        dataKey="value"
                        fill={color}
                        radius={[2, 2, 0, 0]}
                        maxBarSize={8}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

// ── Trend Badge ────────────────────────────────────────────────────

function TrendBadge({ value, invertColor }: { value: number; invertColor?: boolean }) {
    if (value === 0) return null

    const isPositive = value > 0
    const color = invertColor
        ? (isPositive ? 'danger' : 'success')
        : (isPositive ? 'success' : 'danger')

    return (
        <Chip
            size="sm"
            variant="flat"
            color={color}
            radius="sm"
            startContent={
                isPositive
                    ? <TrendUpIcon size={12} weight="bold" />
                    : <TrendDownIcon size={12} weight="bold" />
            }
            classNames={{ content: 'text-[0.65rem] font-semibold px-0.5' }}
        >
            {isPositive ? '+' : ''}{value}%
        </Chip>
    )
}

// ── KPI Card (Kpi Stat 7 style) ────────────────────────────────────

function FinancialKpiCard({ title, value, change, sparkData, sparkColor, icon, valueClassName }: {
    title: string
    value: string
    change: number
    sparkData?: SparkDataPoint[]
    sparkColor?: string
    icon: React.ReactNode
    valueClassName?: string
    invertTrendColor?: boolean
}) {
    return (
        <Card className="dark:border-default-100 border border-transparent">
            <div className="flex items-center justify-between p-4">
                <div className="flex flex-col gap-y-1.5">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-default-100">
                            {icon}
                        </div>
                        <dt className="text-small text-default-500 font-medium">{title}</dt>
                    </div>
                    <div className="flex items-center gap-2 pl-0.5">
                        <dd className={`text-2xl font-bold ${valueClassName ?? 'text-default-700'}`}>{value}</dd>
                        <TrendBadge value={change} />
                    </div>
                </div>
                {sparkData && sparkColor && (
                    <SparkBars data={sparkData} color={sparkColor} />
                )}
            </div>
        </Card>
    )
}

// ── Chart Card wrapper ─────────────────────────────────────────────

function ChartCard({ title, children, className, icon }: {
    title: string
    children: React.ReactNode
    className?: string
    icon?: React.ReactNode
}) {
    return (
        <Card className={`dark:border-default-100 border border-transparent p-4 ${className ?? ''}`}>
            <div className="mb-3 flex items-center gap-2">
                {icon}
                <h3 className="text-small text-default-500 font-medium">{title}</h3>
            </div>
            {children}
        </Card>
    )
}

// ── Main component ─────────────────────────────────────────────────

interface FinancialReportProps {
    data?: FinancialReportResponse
    isLoading: boolean
    period?: ReportPeriod
}

export function FinancialReport({ data, isLoading, period }: FinancialReportProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading financial data..." variant="wave" />
            </div>
        )
    }

    if (!data || (data.summary.totalIncome === 0 && data.summary.totalExpenses === 0)) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <CurrencyDollarIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No financial data available</p>
                    <p className="text-default-400 text-small">
                        There is no income or expense data for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { summary, comparison, trend, expenseBreakdown, dailyCashFlow } = data
    const showSpark = period === 'this_week' && summary.dailyIncomeSpark.length >= 2

    return (
        <div className="space-y-5">
            {/* KPI Cards Row — Kpi Stat 7 style */}
            <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
                <FinancialKpiCard
                    title="Total Income"
                    value={formatCompact(summary.totalIncome)}
                    change={comparison.incomeChange}
                    sparkData={showSpark ? summary.dailyIncomeSpark : undefined}
                    sparkColor={INCOME_COLOR}
                    icon={<CurrencyDollarIcon size={16} className="text-success" weight="duotone" />}
                />
                <FinancialKpiCard
                    title="Total Expenses"
                    value={formatCompact(summary.totalExpenses)}
                    change={comparison.expenseChange}
                    invertTrendColor
                    sparkData={showSpark ? summary.dailyExpenseSpark : undefined}
                    sparkColor={EXPENSE_COLOR}
                    icon={<ReceiptIcon size={16} className="text-danger" weight="duotone" />}
                />
                <FinancialKpiCard
                    title="Net Profit / Loss"
                    value={formatCompact(summary.netProfitLoss)}
                    change={comparison.netChange}
                    icon={<ScalesIcon size={16} className="text-primary" weight="duotone" />}
                    valueClassName={summary.netProfitLoss >= 0 ? 'text-success' : 'text-danger'}
                />
            </dl>

            {/* Income vs Expenses Bar Chart + Expense Category Donut */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <ChartCard
                    title="Income vs Expenses"
                    className="lg:col-span-2"
                    icon={<ChartBarIcon size={16} className="text-default-400" weight="duotone" />}
                >
                    {trend.length > 0 ? (
                        <>
                            <ResponsiveContainer
                                className="[&_.recharts-surface]:outline-hidden"
                                width="100%"
                                height={300}
                            >
                                <BarChart
                                    data={trend}
                                    margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                                >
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
                                        tickFormatter={formatDate}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        className="fill-default-500"
                                        tickFormatter={formatCompact}
                                    />
                                    <Tooltip
                                        content={({ active, payload, label }) => (
                                            <ChartTooltip
                                                active={active}
                                                label={label ? formatDate(String(label)) : ''}
                                                payload={payload?.map((p) => ({
                                                    name: String(p.dataKey) === 'income' ? 'Income' : 'Expenses',
                                                    value: p.value as number,
                                                    color: String(p.dataKey) === 'income' ? INCOME_COLOR : EXPENSE_COLOR,
                                                }))}
                                            />
                                        )}
                                        cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                                    />
                                    <Bar
                                        dataKey="income"
                                        fill={INCOME_COLOR}
                                        radius={[4, 4, 0, 0]}
                                        animationDuration={1000}
                                        animationEasing="ease"
                                    />
                                    <Bar
                                        dataKey="expenses"
                                        fill={EXPENSE_COLOR}
                                        radius={[4, 4, 0, 0]}
                                        animationDuration={1000}
                                        animationEasing="ease"
                                    />
                                </BarChart>
                            </ResponsiveContainer>

                            {/* Legend */}
                            <div className="mt-3 flex items-center justify-center gap-6 text-tiny text-default-500">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
                                    <span>Income</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EXPENSE_COLOR }} />
                                    <span>Expenses</span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex h-[300px] items-center justify-center text-default-400 text-small">
                            No trend data
                        </div>
                    )}
                </ChartCard>

                <ChartCard
                    title="Expense Breakdown"
                    icon={<ChartPieIcon size={16} className="text-default-400" weight="duotone" />}
                >
                    {expenseBreakdown.length > 0 ? (
                        <div className="flex h-full flex-col items-center gap-4">
                            <ResponsiveContainer
                                className="[&_.recharts-surface]:outline-hidden"
                                width="100%"
                                height={200}
                            >
                                <RadialBarChart
                                    innerRadius="20%"
                                    outerRadius="90%"
                                    data={expenseBreakdown.slice(0, 6).map((item, index) => ({
                                        name: item.category,
                                        value: item.percentage,
                                        amount: item.amount,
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
                                                        value: d.amount,
                                                        color: d.fill,
                                                    }]}
                                                />
                                            )
                                        }}
                                        cursor={false}
                                    />
                                </RadialBarChart>
                            </ResponsiveContainer>

                            <div className="text-tiny text-default-500 flex w-full flex-col gap-2.5 px-2">
                                {expenseBreakdown.slice(0, 6).map((item, index) => (
                                    <div key={item.category} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="h-2.5 w-2.5 flex-none rounded-full"
                                                style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                                            />
                                            <span className="truncate max-w-[120px]">{item.category}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-default-700 font-mono font-medium text-[0.7rem]">
                                                {formatCompact(item.amount)}
                                            </span>
                                            <Chip
                                                size="sm"
                                                variant="flat"
                                                radius="sm"
                                                classNames={{ content: 'text-[0.6rem] font-medium' }}
                                            >
                                                {item.percentage}%
                                            </Chip>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-[300px] items-center justify-center text-default-400 text-small">
                            No expense data
                        </div>
                    )}
                </ChartCard>
            </div>

            {/* Cash Flow Area Chart */}
            <ChartCard
                title="Cash Flow"
                icon={<WalletIcon size={16} className="text-default-400" weight="duotone" />}
            >
                {dailyCashFlow.length > 0 ? (
                    <>
                        <ResponsiveContainer
                            className="[&_.recharts-surface]:outline-hidden"
                            width="100%"
                            height={300}
                        >
                            <AreaChart
                                data={dailyCashFlow}
                                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="incomeFlowGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={INCOME_COLOR} stopOpacity={0.2} />
                                        <stop offset="100%" stopColor={INCOME_COLOR} stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="expenseFlowGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={EXPENSE_COLOR} stopOpacity={0.2} />
                                        <stop offset="100%" stopColor={EXPENSE_COLOR} stopOpacity={0} />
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
                                    tickFormatter={formatDate}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    className="fill-default-500"
                                    tickFormatter={formatCompact}
                                />
                                <Tooltip
                                    content={({ active, payload, label }) => (
                                        <ChartTooltip
                                            active={active}
                                            label={label ? formatDate(String(label)) : ''}
                                            payload={payload?.map((p) => {
                                                const key = String(p.dataKey)
                                                const nameMap: Record<string, string> = {
                                                    income: 'Income',
                                                    expenses: 'Expenses',
                                                    cumulativeNet: 'Cumulative Net',
                                                }
                                                const colorMap: Record<string, string> = {
                                                    income: INCOME_COLOR,
                                                    expenses: EXPENSE_COLOR,
                                                    cumulativeNet: NET_COLOR,
                                                }
                                                return {
                                                    name: nameMap[key] ?? key,
                                                    value: p.value as number,
                                                    color: colorMap[key] ?? NET_COLOR,
                                                }
                                            })}
                                        />
                                    )}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stroke={INCOME_COLOR}
                                    strokeWidth={2}
                                    fill="url(#incomeFlowGradient)"
                                    animationDuration={1000}
                                    animationEasing="ease"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="expenses"
                                    stroke={EXPENSE_COLOR}
                                    strokeWidth={2}
                                    fill="url(#expenseFlowGradient)"
                                    animationDuration={1000}
                                    animationEasing="ease"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="cumulativeNet"
                                    stroke={NET_COLOR}
                                    strokeWidth={2.5}
                                    strokeDasharray="6 3"
                                    fill="none"
                                    animationDuration={1000}
                                    animationEasing="ease"
                                />
                            </AreaChart>
                        </ResponsiveContainer>

                        {/* Legend */}
                        <div className="mt-3 flex items-center justify-center gap-6 text-tiny text-default-500">
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: INCOME_COLOR }} />
                                <span>Income</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EXPENSE_COLOR }} />
                                <span>Expenses</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: NET_COLOR }} />
                                <span>Cumulative Net</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex h-[300px] items-center justify-center text-default-400 text-small">
                        No cash flow data
                    </div>
                )}
            </ChartCard>
        </div>
    )
}
