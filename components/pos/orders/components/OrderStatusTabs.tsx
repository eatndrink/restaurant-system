"use client"

import type { OrderStatus } from "@/lib/shared/types"

import { useMemo } from "react"
import { Tabs, Tab } from "@heroui/tabs"
import { CheckIcon } from "@phosphor-icons/react/dist/ssr"

import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"

interface OrderStatusTabsProps {
  currentStatus: OrderStatus
  workflowStatuses: OrderStatus[]
}

const STATUS_ORDER: Record<OrderStatus, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY: 3,
  SERVED: 4,
  COMPLETED: 5,
  CANCELLED: 6
}

const DEFAULT_WORKFLOW_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
]

export function OrderStatusTabs({ currentStatus, workflowStatuses }: OrderStatusTabsProps) {
  const displayStatuses = useMemo(() => {
    const baseStatuses: OrderStatus[] = (workflowStatuses.length > 0 ? workflowStatuses : DEFAULT_WORKFLOW_STATUSES)
      .filter((status) => status !== "CANCELLED")

    if (!baseStatuses.includes(currentStatus)) {
      baseStatuses.push(currentStatus)
    }

    return Array.from(new Set(baseStatuses)).sort((left, right) => STATUS_ORDER[left] - STATUS_ORDER[right])
  }, [currentStatus, workflowStatuses])

  const currentIndex = displayStatuses.indexOf(currentStatus)

  return (
    <Tabs
      selectedKey={currentStatus}
      radius="lg"
      classNames={{
        tabList: "w-full justify-start overflow-x-auto sm:justify-center",
        cursor: "w-full",
        tab: "pointer-events-none",
        tabContent: "group-data-[selected=true]:text-primary"
      }}
    >
      {displayStatuses.map((status, index) => {
        const isPassed = currentStatus !== "CANCELLED" && index < currentIndex
        const isFinalized = status === currentStatus && (currentStatus === "COMPLETED" || currentStatus === "CANCELLED")

        return (
          <Tab
            key={status}
            title={
              <div className="flex items-center gap-2">
                {(isPassed || isFinalized) && (
                  <CheckIcon size={16} weight="bold" className="text-success" />
                )}
                <span>{ORDER_STATUS_LABELS[status]}</span>
              </div>
            }
          />
        )
      })}
    </Tabs>
  )
}
