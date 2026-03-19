'use client'

import type { PLTrendPoint } from '@/lib/shared/types'

import { ChartBarIcon } from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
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
} from '../shared'

interface IncomeExpensesChartProps {
    data: PLTrendPoint[]
}

export function IncomeExpensesChart({ data }: IncomeExpensesChartProps) {
    return (
        <ChartCard
            title="Income vs Expenses"
            className="lg:col-span-2"
            icon={<ChartBarIcon size={16} className="text-default-400" weight="duotone" />}
        >
            {data.length > 0 ? (
                <>
                    <ResponsiveContainer
                        className="[&_.recharts-surface]:outline-hidden"
                        width="100%"
                        height={300}
                    >
                        <BarChart
                            data={data}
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
    )
}
