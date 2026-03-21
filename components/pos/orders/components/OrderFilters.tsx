"use client"

import type { OrderStatus, OrderType, OrderStatusFilter, OrderSortOption, PaymentStatusFilter } from "@/lib/shared/types"

import { useMemo } from "react"
import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS } from "@/lib/shared/constants/order.constants"

interface OrderFiltersProps {
  selectedStatus: OrderStatusFilter
  onStatusChange: (status: OrderStatusFilter) => void
  selectedPaymentStatus: PaymentStatusFilter
  onPaymentStatusChange: (status: PaymentStatusFilter) => void
  selectedType: OrderType | "all"
  onTypeChange: (type: OrderType | "all") => void
  selectedStaff: string
  onStaffChange: (staff: string) => void
  staffOptions: string[]
  sortBy: OrderSortOption
  onSortChange: (sort: OrderSortOption) => void
  statusCounts: Record<string, number>
  paymentStatusCounts: Record<string, number>
  workflowStatuses?: OrderStatus[]
}

const SORT_OPTIONS = [
  { key: "latest" as const, label: "Latest Order" },
  { key: "oldest" as const, label: "Oldest Order" },
  { key: "type" as const, label: "Order Type" }
]

const TYPE_OPTIONS: Array<{ key: OrderType | "all"; label: string }> = [
  { key: "all", label: "All Types" },
  { key: "DINE_IN", label: ORDER_TYPE_LABELS.DINE_IN },
  { key: "TAKEAWAY", label: ORDER_TYPE_LABELS.TAKEAWAY },
  { key: "DELIVERY", label: ORDER_TYPE_LABELS.DELIVERY },
]

const PAYMENT_STATUS_FILTERS: Array<{ key: PaymentStatusFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "PENDING", label: PAYMENT_STATUS_LABELS.PENDING },
  { key: "PARTIAL", label: PAYMENT_STATUS_LABELS.PARTIAL },
  { key: "PAID", label: PAYMENT_STATUS_LABELS.PAID },
  { key: "REFUNDED", label: PAYMENT_STATUS_LABELS.REFUNDED },
]

const DEFAULT_WORKFLOW_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
]

export function OrderFilters({
  selectedStatus,
  onStatusChange,
  selectedPaymentStatus,
  onPaymentStatusChange,
  selectedType,
  onTypeChange,
  selectedStaff,
  onStaffChange,
  staffOptions,
  sortBy,
  onSortChange,
  statusCounts,
  paymentStatusCounts,
  workflowStatuses = DEFAULT_WORKFLOW_STATUSES
}: OrderFiltersProps) {
  const statusFilters = useMemo(() => {
    const filters: Array<{ key: OrderStatusFilter; label: string }> = [
      { key: "all", label: "All" }
    ]

    workflowStatuses
      .filter((status) => status !== "CANCELLED")
      .forEach((status) => {
        filters.push({
          key: status,
          label: ORDER_STATUS_LABELS[status] || status
        })
      })

    if (!filters.some((filter) => filter.key === "CANCELLED")) {
      filters.push({
        key: "CANCELLED",
        label: ORDER_STATUS_LABELS.CANCELLED
      })
    }

    return filters
  }, [workflowStatuses])

  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {statusFilters.map((filter) => {
            const isSelected = selectedStatus === filter.key
            const count = statusCounts[filter.key] ?? 0

            return (
              <Chip
                key={filter.key}
                variant={isSelected ? "solid" : "flat"}
                color={isSelected ? "primary" : "default"}
                radius="lg"
                className="cursor-pointer px-4"
                onClick={() => onStatusChange(filter.key)}
              >
                <span className="font-medium">
                  {filter.label} <span className="ml-1">{count}</span>
                </span>
              </Chip>
            )
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Select
            label="Type"
            selectedKeys={[selectedType]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0] as OrderType | "all"
              if (selected) onTypeChange(selected)
            }}
            radius="lg"
            size="sm"
            className="w-36"
            classNames={{
              label: "text-sm",
              value: "text-sm"
            }}
          >
            {TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.key}>
                {option.label}
              </SelectItem>
            ))}
          </Select>

          {staffOptions.length > 0 && (
            <Select
              label="Staff"
              selectedKeys={[selectedStaff]}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as string
                if (selected) onStaffChange(selected)
              }}
              radius="lg"
              size="sm"
              className="w-44"
              classNames={{
                label: "text-sm",
                value: "text-sm"
              }}
            >
              {["all", ...staffOptions].map((name) => (
                <SelectItem key={name}>
                  {name === "all" ? "All Staff" : name}
                </SelectItem>
              ))}
            </Select>
          )}

          <Select
            label="Sort by"
            selectedKeys={[sortBy]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0] as OrderSortOption
              if (selected) onSortChange(selected)
            }}
            radius="lg"
            size="sm"
            className="w-40"
            classNames={{
              label: "text-sm",
              value: "text-sm"
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.key}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-default-500 font-medium mr-1">Payment:</span>
        {PAYMENT_STATUS_FILTERS.map((filter) => {
          const isSelected = selectedPaymentStatus === filter.key
          const count = paymentStatusCounts[filter.key] ?? 0
          const chipColor = filter.key !== "all" ? PAYMENT_STATUS_COLORS[filter.key] : undefined

          return (
            <Chip
              key={filter.key}
              variant={isSelected ? "solid" : "flat"}
              color={isSelected ? (chipColor ?? "primary") : "default"}
              radius="lg"
              className="cursor-pointer px-4"
              onClick={() => onPaymentStatusChange(filter.key)}
            >
              <span className="font-medium">
                {filter.label} <span className="ml-1">{count}</span>
              </span>
            </Chip>
          )
        })}
      </div>
    </div>
  )
}
