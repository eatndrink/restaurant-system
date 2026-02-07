"use client"

import type { OrderType, OrderStatus, PaymentStatus } from "@/lib/shared/types"
import type { Selection } from "@heroui/table"

import { Select, SelectItem } from "@heroui/select"

import { ORDER_TYPE_OPTIONS, HISTORY_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "@/lib/shared/constants/history.constants"

interface HistoryFiltersProps {
  selectedTypes: Set<OrderType>
  selectedStatus: OrderStatus | "ALL"
  selectedPaymentStatus: PaymentStatus | "ALL"
  onTypesChange: (types: Set<OrderType>) => void
  onStatusChange: (status: OrderStatus | "ALL") => void
  onPaymentStatusChange: (status: PaymentStatus | "ALL") => void
}

export function HistoryFilters({
  selectedTypes,
  selectedStatus,
  selectedPaymentStatus,
  onTypesChange,
  onStatusChange,
  onPaymentStatusChange,
}: HistoryFiltersProps) {
  const handleTypesChange = (keys: Selection) => {
    if (keys === "all") {
      const allTypes = new Set(ORDER_TYPE_OPTIONS.map(o => o.key))
      onTypesChange(allTypes)
      return
    }
    onTypesChange(new Set(Array.from(keys) as OrderType[]))
  }

  return (
    <>
      <Select
        size="sm"
        radius="lg"
        variant="bordered"
        selectionMode="multiple"
        placeholder="All Types"
        selectedKeys={selectedTypes}
        onSelectionChange={handleTypesChange}
        className="w-40"
        aria-label="Filter by order type"
      >
        {ORDER_TYPE_OPTIONS.map(option => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>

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
    </>
  )
}
