"use client"

import type { Order } from "@/lib/shared/types"

import React from "react"
import { Chip } from "@heroui/chip"

import { ORDER_TYPE_LABELS } from "@/lib/shared/constants/order.constants"

export const renderOrderCell = (
  order: Order,
  columnKey: string,
  onRowClick?: (order: Order) => void,
): React.ReactNode => {
  const cellContent = (() => {
    switch (columnKey) {
      case "orderNumber":
        return <span className="font-semibold text-primary">{order.orderNumber}</span>

      case "type":
        return (
          <Chip size="sm" variant="flat" radius="lg">
            {ORDER_TYPE_LABELS[order.type]}
          </Chip>
        )

      case "tableNumber":
        return order.tableNumber ? (
          <span className="font-medium">{order.tableNumber}</span>
        ) : (
          <span className="text-default-400">-</span>
        )

      case "customerName":
        return order.customerName ? (
          <span>{order.customerName}</span>
        ) : (
          <span className="text-default-400">-</span>
        )

      case "total":
        return <span className="font-semibold">${order.total.toFixed(2)}</span>

      case "createdAt":
        return (
          <span className="text-sm">
            {new Date(order.createdAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </span>
        )

      default:
        return "-"
    }
  })()

  return (
    <div className="cursor-pointer" onClick={() => onRowClick?.(order)}>
      {cellContent}
    </div>
  )
}
