'use client'

import { formatCurrency } from './analytics.formatters'

interface ChartTooltipProps {
    active?: boolean
    payload?: Array<{ name: string; value: number; color: string }>
    label?: string
    formatter?: (value: number) => string
}

export function ChartTooltip({ active, payload, label, formatter }: ChartTooltipProps) {
    if (!active || !payload?.length) return null
    const fmt = formatter ?? formatCurrency

    return (
        <div className="rounded-medium bg-background border-default-200 flex flex-col gap-1 border px-3 py-2 shadow-small">
            {label && <span className="text-default-500 text-tiny font-medium">{label}</span>}
            {payload.map((entry, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span
                        className="h-2 w-2 flex-none rounded-full"
                        style={{ backgroundColor: entry.color }}
                    />
                    <div className="text-default-700 flex w-full items-center justify-between gap-x-2 text-xs">
                        <span className="text-default-500">{entry.name}</span>
                        <span className="text-default-700 font-mono font-medium">
                            {fmt(entry.value)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}
