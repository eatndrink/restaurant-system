'use client'

import type { OrderTypeBreakdown as OrderTypeBreakdownType } from '@/lib/shared/types'

import { Chip } from '@heroui/chip'
import {
    ForkKnifeIcon,
    PackageIcon,
    TruckIcon,
} from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    RadialBarChart,
    RadialBar,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, ORDER_TYPE_COLORS } from '../shared'

import { ORDER_TYPE_LABELS } from '@/lib/shared/constants/order.constants'

const ORDER_TYPE_ICONS: Record<string, React.ReactNode> = {
    DINE_IN: <ForkKnifeIcon size={16} weight="duotone" />,
    TAKEAWAY: <PackageIcon size={16} weight="duotone" />,
    DELIVERY: <TruckIcon size={16} weight="duotone" />,
}

interface OrdersByTypeChartProps {
    data: OrderTypeBreakdownType[]
}

export function OrdersByTypeChart({ data }: OrdersByTypeChartProps) {
    return (
        <ChartCard title="Orders by Type">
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
                            data={(() => {
                                const total = data.reduce((s, i) => s + i.count, 0)
                                return data.map((item, index) => ({
                                    name: item.type,
                                    value: total > 0 ? Math.round((item.count / total) * 100) : 0,
                                    count: item.count,
                                    fill: ORDER_TYPE_COLORS[index % ORDER_TYPE_COLORS.length],
                                })).reverse()
                            })()}
                            startAngle={90}
                            endAngle={-270}
                            barSize={12}
                        >
                            <RadialBar
                                background={{ fill: 'hsl(var(--heroui-default-100))' }}
                                dataKey="value"
                                cornerRadius={6}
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
                                                name: ORDER_TYPE_LABELS[d.name as keyof typeof ORDER_TYPE_LABELS] ?? d.name,
                                                value: d.count,
                                                color: d.fill,
                                            }]}
                                            formatter={(v) => `${v} orders`}
                                        />
                                    )
                                }}
                                cursor={false}
                            />
                        </RadialBarChart>
                    </ResponsiveContainer>

                    <div className="text-tiny text-default-500 flex w-full flex-col gap-3 px-2">
                        {data.map((item, index) => {
                            const total = data.reduce((s, i) => s + i.count, 0)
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
    )
}
