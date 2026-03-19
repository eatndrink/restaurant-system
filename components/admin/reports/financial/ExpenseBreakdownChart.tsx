'use client'

import type { ExpenseCategoryBreakdown } from '@/lib/shared/types'

import { Chip } from '@heroui/chip'
import { ChartPieIcon } from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    RadialBarChart,
    RadialBar,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, formatCompact, CATEGORY_COLORS } from '../shared'

interface ExpenseBreakdownChartProps {
    data: ExpenseCategoryBreakdown[]
}

export function ExpenseBreakdownChart({ data }: ExpenseBreakdownChartProps) {
    return (
        <ChartCard
            title="Expense Breakdown"
            icon={<ChartPieIcon size={16} className="text-default-400" weight="duotone" />}
        >
            {data.length > 0 ? (
                <div className="flex h-full flex-col items-center gap-4">
                    <ResponsiveContainer
                        className="[&_.recharts-surface]:outline-hidden"
                        width="100%"
                        height={200}
                    >
                        <RadialBarChart
                            innerRadius="20%"
                            outerRadius="90%"
                            data={data.slice(0, 6).map((item, index) => ({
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
                        {data.slice(0, 6).map((item, index) => (
                            <div key={item.category} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span
                                        className="h-2.5 w-2.5 flex-none rounded-full"
                                        style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                                    />
                                    <span className="max-w-[120px] truncate">{item.category}</span>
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
    )
}
