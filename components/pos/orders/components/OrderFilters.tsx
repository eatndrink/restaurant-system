"use client"

import type { OrderStatus, OrderStatusFilter, OrderSortOption } from "@/lib/shared/types"

import { useMemo } from "react"
import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"

interface OrderFiltersProps {
  selectedStatus: OrderStatusFilter
  onStatusChange: (status: OrderStatusFilter) => void
  sortBy: OrderSortOption
  onSortChange: (sort: OrderSortOption) => void
  statusCounts: Record<string, number>
  workflowStatuses?: OrderStatus[]
}

const SORT_OPTIONS = [
  { key: "latest" as const, label: "Latest Order" },
  { key: "oldest" as const, label: "Oldest Order" },
  { key: "type" as const, label: "Order Type" }
]

const DEFAULT_WORKFLOW_STATUSES: OrderStatus[] = [
  "PENDING",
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
  sortBy,
  onSortChange,
  statusCounts,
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
    <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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

      <Select
        label="Sort by"
        selectedKeys={[sortBy]}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys)[0] as OrderSortOption
          if (selected) onSortChange(selected)
        }}
        radius="lg"
        size="sm"
        className="w-full sm:w-56 xl:w-48"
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
  )
}
