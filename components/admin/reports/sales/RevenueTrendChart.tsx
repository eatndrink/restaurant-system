'use client'

import type { RevenueTrendPoint } from '@/lib/shared/types'

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, formatCompact } from '../shared'

interface RevenueTrendChartProps {
    data: RevenueTrendPoint[]
}

export function RevenueTrendChart({ data }: RevenueTrendChartProps) {
    return (
        <ChartCard title="Revenue Trend" className="lg:col-span-2">
            {data.length > 0 ? (
                <ResponsiveContainer
                    className="[&_.recharts-surface]:outline-hidden"
                    width="100%"
                    height={280}
                >
                    <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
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
    )
}
