"use client"

import type { OrderStatus, OrderStatusFilter, OrderSortOption } from "@/lib/shared/types"
import type { TenantSettings } from "@/lib/shared/types/tenant"

import { useMemo } from "react"
import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"
import { getWorkflowStatuses } from "@/lib/shared/utils/workflow.utils"

interface OrderFiltersProps {
  selectedStatus: OrderStatusFilter
  onStatusChange: (status: OrderStatusFilter) => void
  sortBy: OrderSortOption
  onSortChange: (sort: OrderSortOption) => void
  statusCounts: Record<string, number>
  workflowTemplate?: TenantSettings['workflowTemplate']
}

const SORT_OPTIONS = [
  { key: "latest" as const, label: "Latest Order" },
  { key: "oldest" as const, label: "Oldest Order" },
  { key: "type" as const, label: "Order Type" }
]

export function OrderFilters({
  selectedStatus,
  onStatusChange,
  sortBy,
  onSortChange,
  statusCounts,
  workflowTemplate = "STANDARD"
}: OrderFiltersProps) {
  // Generate status filters based on tenant's workflow template
  const statusFilters = useMemo(() => {
    const workflowStatuses = getWorkflowStatuses(workflowTemplate)

    // Always include "all" as first option, plus CANCELLED
    const filters: Array<{ key: OrderStatusFilter; label: string }> = [
      { key: "all", label: "All" }
    ]

    // Add statuses from workflow
    workflowStatuses.forEach((status: OrderStatus) => {
      filters.push({
        key: status,
        label: ORDER_STATUS_LABELS[status] || status
      })
    })

    // Add CANCELLED if not already included (it's always valid)
    if (!workflowStatuses.includes("CANCELLED")) {
      filters.push({ key: "CANCELLED", label: "Cancelled" })
    }

    return filters
  }, [workflowTemplate])

  return (
    <div className="flex items-center justify-between gap-4 mb-6">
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
              size="lg"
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
        className="w-48"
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
