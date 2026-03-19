'use client'

import type { PeakHourData } from '@/lib/shared/types'

import { ClockIcon } from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, formatHour } from '../shared'

interface PeakHoursChartProps {
    data: PeakHourData[]
}

export function PeakHoursChart({ data }: PeakHoursChartProps) {
    return (
        <ChartCard title="Peak Hours">
            {data.length > 0 ? (
                <ResponsiveContainer
                    className="[&_.recharts-surface]:outline-hidden"
                    width="100%"
                    height={280}
                >
                    <BarChart
                        data={data}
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
    )
}
