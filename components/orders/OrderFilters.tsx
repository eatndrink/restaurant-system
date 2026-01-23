"use client"

import type { OrderStatusFilter, OrderSortOption } from "@/lib/shared/types"

import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

interface OrderFiltersProps {
  selectedStatus: OrderStatusFilter
  onStatusChange: (status: OrderStatusFilter) => void
  sortBy: OrderSortOption
  onSortChange: (sort: OrderSortOption) => void
  statusCounts: Record<string, number>
}

const STATUS_FILTERS: Array<{ key: OrderStatusFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "READY", label: "Ready" },
  { key: "COMPLETED", label: "Completed" }
]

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
  statusCounts
}: OrderFiltersProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-2">
        {STATUS_FILTERS.map((filter) => {
          const isSelected = selectedStatus === filter.key
          const count = statusCounts[filter.key]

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
