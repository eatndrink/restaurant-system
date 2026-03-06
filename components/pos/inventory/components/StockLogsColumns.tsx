"use client"

import type { InventoryLogItem, DailyInventoryItem } from "@/lib/shared/types"

import { Chip } from "@heroui/chip"

import {
    INVENTORY_LOG_TYPE_LABELS,
    INVENTORY_LOG_TYPE_COLORS,
} from "@/lib/shared/constants/stock-logs.constants"

export function renderLogCell(log: InventoryLogItem, columnKey: string) {
    switch (columnKey) {
        case "createdAt":
            return (
                <span className="text-sm">
                    {new Date(log.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </span>
            )

        case "ingredientName":
            return <span className="text-sm font-medium">{log.ingredientName}</span>

        case "type":
            return (
                <Chip
                    size="sm"
                    variant="flat"
                    color={INVENTORY_LOG_TYPE_COLORS[log.type]}
                >
                    {INVENTORY_LOG_TYPE_LABELS[log.type]}
                </Chip>
            )

        case "quantity": {
            const isPositive = log.quantity > 0
            return (
                <span className={`text-sm font-mono ${isPositive ? "text-success" : "text-danger"}`}>
                    {isPositive ? "+" : ""}{log.quantity.toFixed(1)}
                </span>
            )
        }

        case "stock":
            return (
                <span className="text-sm text-default-500 font-mono">
                    {log.previousStock.toFixed(1)} → {log.newStock.toFixed(1)}
                </span>
            )

        case "performedBy":
            return <span className="text-sm">{log.performedBy.name}</span>

        case "notes":
            return (
                <span className="text-sm text-default-400 truncate max-w-[200px] block">
                    {log.notes || "—"}
                </span>
            )

        case "source": {
            if (log.type !== 'USAGE' || log.consumedBy.length === 0) {
                return <span className="text-sm text-default-400">—</span>
            }

            return (
                <div className="flex flex-col gap-0.5">
                    {log.orderNumber && (
                        <span className="text-xs text-default-400 font-mono">{log.orderNumber}</span>
                    )}
                    <span className="text-sm text-default-700 truncate max-w-[200px]">
                        {log.consumedBy.join(', ')}
                    </span>
                </div>
            )
        }

        default:
            return null
    }
}

export function renderReportCell(item: DailyInventoryItem, columnKey: string) {
    switch (columnKey) {
        case "ingredientName":
            return <span className="text-sm font-medium">{item.ingredientName}</span>

        case "usageUnit":
            return <span className="text-sm text-default-400">{item.usageUnit}</span>

        case "openingStock":
            return <span className="text-sm font-mono">{item.openingStock.toFixed(1)}</span>

        case "totalIntake":
            return (
                <span className={`text-sm font-mono ${item.totalIntake > 0 ? "text-success" : "text-default-400"}`}>
                    {item.totalIntake > 0 ? `+${item.totalIntake.toFixed(1)}` : "0.0"}
                </span>
            )

        case "totalUsage":
            return (
                <span className={`text-sm font-mono ${item.totalUsage > 0 ? "text-danger" : "text-default-400"}`}>
                    {item.totalUsage > 0 ? `-${item.totalUsage.toFixed(1)}` : "0.0"}
                </span>
            )

        case "totalWaste":
            return (
                <span className={`text-sm font-mono ${item.totalWaste > 0 ? "text-warning" : "text-default-400"}`}>
                    {item.totalWaste > 0 ? `-${item.totalWaste.toFixed(1)}` : "0.0"}
                </span>
            )

        case "adjustments": {
            const isPositive = item.adjustments > 0
            const isZero = item.adjustments === 0
            return (
                <span className={`text-sm font-mono ${isZero ? "text-default-400" : isPositive ? "text-success" : "text-danger"}`}>
                    {isZero ? "0.0" : `${isPositive ? "+" : ""}${item.adjustments.toFixed(1)}`}
                </span>
            )
        }

        case "closingStock":
            return <span className="text-sm font-mono font-semibold">{item.closingStock.toFixed(1)}</span>

        default:
            return null
    }
}
