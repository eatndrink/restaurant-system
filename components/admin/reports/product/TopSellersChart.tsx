'use client'

import type { TopSellerItem } from '@/lib/shared/types'

import { Chip } from '@heroui/chip'
import { ButtonGroup, Button } from '@heroui/button'
import { PercentIcon } from '@phosphor-icons/react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'

import { ChartCard, ChartTooltip, formatCurrency, formatCompact } from '../shared'

type RankMode = 'quantity' | 'revenue'

interface TopSellersChartProps {
    data: TopSellerItem[]
    rankMode: RankMode
    onRankModeChange: (mode: RankMode) => void
}

export function TopSellersChart({ data, rankMode, onRankModeChange }: TopSellersChartProps) {
    const sortedTopSellers = [...data].sort((a, b) =>
        rankMode === 'quantity' ? b.quantity - a.quantity : b.revenue - a.revenue,
    )

    const topSellersChartData = sortedTopSellers.map((item) => ({
        name: item.variantName
            ? `${item.productName} (${item.variantName})`
            : item.productName,
        shortName: item.productName.length > 18
            ? `${item.productName.slice(0, 18)}…`
            : item.productName,
        quantity: item.quantity,
        revenue: item.revenue,
        marginPercent: item.marginPercent,
    }))

    const maxValue = rankMode === 'quantity'
        ? Math.max(...sortedTopSellers.map(s => s.quantity), 1)
        : Math.max(...sortedTopSellers.map(s => s.revenue), 1)

    return (
        <ChartCard
            title="Top 10 Sellers"
            className="lg:col-span-2"
            actions={
                <ButtonGroup size="sm" variant="flat" radius="lg">
                    <Button
                        onPress={() => onRankModeChange('quantity')}
                        color={rankMode === 'quantity' ? 'primary' : 'default'}
                        className={rankMode === 'quantity' ? '' : 'text-default-500'}
                    >
                        By Quantity
                    </Button>
                    <Button
                        onPress={() => onRankModeChange('revenue')}
                        color={rankMode === 'revenue' ? 'primary' : 'default'}
                        className={rankMode === 'revenue' ? '' : 'text-default-500'}
                    >
                        By Revenue
                    </Button>
                </ButtonGroup>
            }
        >
            {topSellersChartData.length > 0 ? (
                <ResponsiveContainer
                    className="[&_.recharts-surface]:outline-hidden"
                    width="100%"
                    height={Math.max(280, topSellersChartData.length * 38)}
                >
                    <BarChart
                        data={topSellersChartData}
                        layout="vertical"
                        margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="hsl(var(--heroui-default-200))"
                            horizontal={false}
                        />
                        <XAxis
                            type="number"
                            tick={{ fontSize: 11 }}
                            tickLine={false}
                            axisLine={false}
                            className="fill-default-500"
                            tickFormatter={(val) =>
                                rankMode === 'revenue' ? formatCompact(val) : val.toLocaleString()
                            }
                            domain={[0, maxValue * 1.1]}
                        />
                        <YAxis
                            type="category"
                            dataKey="shortName"
                            tick={{ fontSize: 11 }}
                            tickLine={false}
                            axisLine={false}
                            className="fill-default-500"
                            width={140}
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null
                                const item = payload[0].payload
                                const entries = [
                                    {
                                        name: 'Quantity',
                                        value: item.quantity,
                                        color: 'hsl(var(--heroui-primary))',
                                    },
                                    {
                                        name: 'Revenue',
                                        value: item.revenue,
                                        color: 'hsl(var(--heroui-success))',
                                    },
                                ]
                                if (item.marginPercent != null) {
                                    entries.push({
                                        name: 'Margin',
                                        value: item.marginPercent,
                                        color: 'hsl(var(--heroui-warning))',
                                    })
                                }
                                return (
                                    <ChartTooltip
                                        active
                                        label={item.name}
                                        payload={entries}
                                        formatter={(v) => {
                                            const entry = entries.find(e => e.value === v)
                                            if (entry?.name === 'Revenue') return formatCurrency(v)
                                            if (entry?.name === 'Margin') return `${v.toFixed(1)}%`
                                            return v.toLocaleString()
                                        }}
                                    />
                                )
                            }}
                            cursor={{ fill: 'hsl(var(--heroui-default-100))' }}
                        />
                        <Bar
                            dataKey={rankMode}
                            fill="hsl(var(--heroui-primary))"
                            radius={[0, 6, 6, 0]}
                            animationDuration={1000}
                            animationEasing="ease"
                            barSize={22}
                            label={({ x, y, width, height, value }) => (
                                <text
                                    x={(x as number) + (width as number) + 6}
                                    y={(y as number) + (height as number) / 2}
                                    fill="hsl(var(--heroui-default-500))"
                                    fontSize={11}
                                    dominantBaseline="middle"
                                    className="font-mono"
                                >
                                    {rankMode === 'revenue'
                                        ? formatCompact(value as number)
                                        : (value as number).toLocaleString()}
                                </text>
                            )}
                        />
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex h-[280px] items-center justify-center text-default-400 text-small">
                    No seller data
                </div>
            )}

            {sortedTopSellers.some(s => s.marginPercent != null) && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-default-100 pt-3">
                    <span className="text-tiny text-default-400 flex items-center gap-1">
                        <PercentIcon size={12} weight="bold" /> Margins:
                    </span>
                    {sortedTopSellers
                        .filter(s => s.marginPercent != null)
                        .slice(0, 5)
                        .map((s) => (
                            <Chip
                                key={`${s.productName}-${s.variantName}`}
                                size="sm"
                                variant="flat"
                                color={
                                    s.marginPercent! >= 50
                                        ? 'success'
                                        : s.marginPercent! >= 25
                                            ? 'warning'
                                            : 'danger'
                                }
                                classNames={{ content: 'text-[0.6rem] font-medium' }}
                            >
                                {s.productName.slice(0, 12)}: {s.marginPercent!.toFixed(1)}%
                            </Chip>
                        ))}
                </div>
            )}
        </ChartCard>
    )
}
