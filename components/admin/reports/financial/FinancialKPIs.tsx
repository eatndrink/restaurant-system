'use client'

import type { PLSummary, PLComparison, SparkDataPoint } from '@/lib/shared/types'

import { Card } from '@heroui/card'
import { Chip } from '@heroui/chip'
import {
    CurrencyDollarIcon,
    ReceiptIcon,
    ScalesIcon,
    TrendUpIcon,
    TrendDownIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    Tooltip,
} from 'recharts'

import { formatCompact, INCOME_COLOR, EXPENSE_COLOR } from '../shared'

// ── Mini Sparkline Bar ─────────────────────────────────────────────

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

function TrendBadge({ value }: { value: number }) {
    if (value === 0) return null

    const isPositive = value > 0
    const color = isPositive ? 'success' : 'danger'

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

// ── Financial KPI Card ─────────────────────────────────────────────

function FinancialKpiCard({ title, value, change, sparkData, sparkColor, icon, valueClassName }: {
    title: string
    value: string
    change: number
    sparkData?: SparkDataPoint[]
    sparkColor?: string
    icon: React.ReactNode
    valueClassName?: string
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

// ── Main export ────────────────────────────────────────────────────

interface FinancialKPIsProps {
    summary: PLSummary
    comparison: PLComparison
    showSpark: boolean
}

export function FinancialKPIs({ summary, comparison, showSpark }: FinancialKPIsProps) {
    return (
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
    )
}
