"use client"

import type { OrderType, OrderStatus, PaymentStatus } from "@/lib/shared/types"

import { Button } from "@heroui/button"
import { Select, SelectItem } from "@heroui/select"

import { ORDER_TYPE_LABELS } from "@/lib/shared/constants/order.constants"
import { HISTORY_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "@/lib/shared/constants/history.constants"

interface HistoryFiltersProps {
  selectedType: OrderType | "ALL"
  selectedStatus: OrderStatus | "ALL"
  selectedPaymentStatus: PaymentStatus | "ALL"
  onTypeChange: (type: OrderType | "ALL") => void
  onStatusChange: (status: OrderStatus | "ALL") => void
  onPaymentStatusChange: (status: PaymentStatus | "ALL") => void
}

export function HistoryFilters({
  selectedType,
  selectedStatus,
  selectedPaymentStatus,
  onTypeChange,
  onStatusChange,
  onPaymentStatusChange,
}: HistoryFiltersProps) {
  const types: (OrderType | "ALL")[] = ["ALL", "DINE_IN", "TAKEAWAY", "DELIVERY"]

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="flex gap-2">
        {types.map(type => (
          <Button
            key={type}
            variant={selectedType === type ? "flat" : "bordered"}
            color={selectedType === type ? "primary" : "default"}
            onPress={() => onTypeChange(type)}
            size="sm"
            radius="lg"
          >
            {type === "ALL" ? "All Types" : ORDER_TYPE_LABELS[type]}
          </Button>
        ))}
      </div>

      <Select
        size="sm"
        radius="lg"
        variant="bordered"
        selectedKeys={[selectedStatus]}
        onSelectionChange={(keys) => {
          const value = Array.from(keys)[0] as OrderStatus | "ALL"
          onStatusChange(value)
        }}
        className="w-40"
        aria-label="Filter by status"
      >
        {HISTORY_STATUS_OPTIONS.map(option => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>

      <Select
        size="sm"
        radius="lg"
        variant="bordered"
        selectedKeys={[selectedPaymentStatus]}
        onSelectionChange={(keys) => {
          const value = Array.from(keys)[0] as PaymentStatus | "ALL"
          onPaymentStatusChange(value)
        }}
        className="w-40"
        aria-label="Filter by payment status"
      >
        {PAYMENT_STATUS_OPTIONS.map(option => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>
    </div>
  )
}
