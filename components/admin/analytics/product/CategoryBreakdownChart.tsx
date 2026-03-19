'use client'

import type { CategoryRevenue } from '@/lib/shared/types'

import { Chip } from '@heroui/chip'
import {
    ResponsiveContainer,
    RadialBarChart,
    RadialBar,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, formatCompact, CATEGORY_COLORS } from '../shared'

interface CategoryBreakdownChartProps {
    data: CategoryRevenue[]
}

export function CategoryBreakdownChart({ data }: CategoryBreakdownChartProps) {
    return (
        <ChartCard title="Category Revenue">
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
                            data={data.map((item, index) => ({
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
                        {data.map((item, index) => (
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
    )
}
