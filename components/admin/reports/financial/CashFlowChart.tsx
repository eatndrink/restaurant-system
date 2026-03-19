'use client'

import type { DailyCashFlowEntry } from '@/lib/shared/types'

import { WalletIcon } from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'

import {
    ChartCard,
    ChartTooltip,
    formatCompact,
    formatDate,
    INCOME_COLOR,
    EXPENSE_COLOR,
    NET_COLOR,
} from '../shared'

interface CashFlowChartProps {
    data: DailyCashFlowEntry[]
}

export function CashFlowChart({ data }: CashFlowChartProps) {
    return (
        <ChartCard
            title="Cash Flow"
            icon={<WalletIcon size={16} className="text-default-400" weight="duotone" />}
        >
            {data.length > 0 ? (
                <>
                    <ResponsiveContainer
                        className="[&_.recharts-surface]:outline-hidden"
                        width="100%"
                        height={300}
                    >
                        <AreaChart
                            data={data}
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
    )
}
