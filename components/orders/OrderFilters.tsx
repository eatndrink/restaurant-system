"use client"

import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

import { OrderStatus } from "@/lib/shared/types/order.types"

export type OrderSortOption = "latest" | "oldest" | "type"

interface OrderFiltersProps {
  selectedStatus: OrderStatus
  onStatusChange: (status: OrderStatus) => void
  sortBy: OrderSortOption
  onSortChange: (sort: OrderSortOption) => void
  statusCounts: Record<OrderStatus, number>
}

const STATUS_FILTERS = [
  { key: "all" as const, label: "All" },
  { key: "PENDING" as const, label: "Pending" },
  { key: "READY_TO_SERVE" as const, label: "Ready to Served" },
  { key: "WAITING_PAYMENT" as const, label: "Waiting for Payment" }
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
          <SelectItem key={option.key} value={option.key}>
            {option.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  )
}
