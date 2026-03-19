'use client'

import type { PaymentMethodBreakdown } from '@/lib/shared/types'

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

import { ChartCard, ChartTooltip, formatCompact, PAYMENT_COLORS } from '../shared'

import { PAYMENT_METHOD_LABELS } from '@/lib/shared/constants/expense.constants'

interface PaymentBreakdownChartProps {
    data: PaymentMethodBreakdown[]
}

export function PaymentBreakdownChart({ data }: PaymentBreakdownChartProps) {
    return (
        <ChartCard title="Payment Methods">
            {data.length > 0 ? (
                <ResponsiveContainer
                    className="[&_.recharts-surface]:outline-hidden"
                    width="100%"
                    height={280}
                >
                    <BarChart
                        data={data.map((item) => ({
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
                            {data.map((item) => (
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
    )
}
