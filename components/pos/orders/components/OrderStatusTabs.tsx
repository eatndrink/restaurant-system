"use client"

import type { OrderStatus } from "@/lib/shared/types"

import { Tabs, Tab } from "@heroui/tabs"
import { CheckIcon } from "@phosphor-icons/react/dist/ssr"

import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"

interface OrderStatusTabsProps {
  currentStatus: OrderStatus
  workflowTemplate: "SIMPLE" | "STANDARD" | "DELIVERY_FOCUSED" | "CUSTOM"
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

const isStatusPassed = (status: OrderStatus, currentStatus: OrderStatus) => {
  return STATUS_ORDER[status] < STATUS_ORDER[currentStatus]
}

export function OrderStatusTabs({ currentStatus, workflowTemplate }: OrderStatusTabsProps) {
  return (
    <Tabs
      selectedKey={currentStatus}
      // variant=""
      radius="lg"
      classNames={{
        tabList: "w-full justify-center",
        cursor: "w-full",
        tab: "pointer-events-none",
        tabContent: "group-data-[selected=true]:text-primary"
      }}
    >
      {workflowTemplate === "SIMPLE" ? (
        <>
          <Tab
            key="PENDING"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("PENDING", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.PENDING}</span>
              </div>
            }
          />
          <Tab
            key="COMPLETED"
            title={
              <div className="flex items-center gap-2">
                {currentStatus === "COMPLETED" && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.COMPLETED}</span>
              </div>
            }
          />
        </>
      ) : (
        <>
          <Tab
            key="PENDING"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("PENDING", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.PENDING}</span>
              </div>
            }
          />
          <Tab
            key="CONFIRMED"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("CONFIRMED", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.CONFIRMED}</span>
              </div>
            }
          />
          <Tab
            key="PREPARING"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("PREPARING", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.PREPARING}</span>
              </div>
            }
          />
          <Tab
            key="READY"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("READY", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.READY}</span>
              </div>
            }
          />
          <Tab
            key="SERVED"
            title={
              <div className="flex items-center gap-2">
                {isStatusPassed("SERVED", currentStatus) && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.SERVED}</span>
              </div>
            }
          />
          <Tab
            key="COMPLETED"
            title={
              <div className="flex items-center gap-2">
                {currentStatus === "COMPLETED" && <CheckIcon size={16} weight="bold" className="text-success" />}
                <span>{ORDER_STATUS_LABELS.COMPLETED}</span>
              </div>
            }
          />
        </>
      )}
    </Tabs>
  )
}
