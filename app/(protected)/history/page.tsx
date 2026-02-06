"use client"

import type { Order } from "@/lib/shared/types"

import { useState, useMemo } from "react"
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react"
import { Chip } from "@heroui/chip"

import { useOrders } from "@/lib/client/queries/order.query"
import { useHistoryPage, useHistoryDrawer } from "@/lib/client/hooks/history"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { DataTable } from "@/components/ui/data-table"
import { HistoryFilters, HistoryDateRange, OrderBillDrawer } from "@/components/pos/history"
import { HISTORY_COLUMNS } from "@/lib/shared/constants/history.constants"
import { ORDER_TYPE_LABELS } from "@/lib/shared/constants/order.constants"

export default function HistoryPage() {
  const [datePreset, setDatePreset] = useState<'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'custom'>('last7days')
  const [customDateRange, setCustomDateRange] = useState<{ start: string; end: string } | null>(null)

  const getDatePreset = (preset: 'today' | 'yesterday' | 'last7days' | 'thisMonth') => {
    const now = new Date()
    const start = new Date()
    const end = new Date()

    switch (preset) {
      case 'today':
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)
        break
      case 'yesterday':
        start.setDate(now.getDate() - 1)
        start.setHours(0, 0, 0, 0)
        end.setDate(now.getDate() - 1)
        end.setHours(23, 59, 59, 999)
        break
      case 'last7days':
        start.setDate(now.getDate() - 7)
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)
        break
      case 'thisMonth':
        start.setDate(1)
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)
        break
    }

    return { start: start.toISOString(), end: end.toISOString() }
  }

  const activeDateRange = useMemo(() => {
    if (datePreset === 'custom' && customDateRange) {
      return customDateRange
    }
    return getDatePreset(datePreset)
  }, [datePreset, customDateRange])

  const { data, isLoading } = useOrders({
    startDate: activeDateRange.start,
    endDate: activeDateRange.end,
  })

  const {
    selectedType,
    selectedStatus,
    selectedPaymentStatus,
    searchQuery,
    setSelectedType,
    setSelectedStatus,
    setSelectedPaymentStatus,
    setSearchQuery,
    filteredItems,
  } = useHistoryPage({ orders: data })

  const { selectedOrder, isOpen, onOpenChange, openView } = useHistoryDrawer()

  const renderCell = (order: Order, columnKey: string): React.ReactNode => {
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
      <div className="cursor-pointer" onClick={() => openView(order)}>
        {cellContent}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<ClockCounterClockwiseIcon size={32} weight="duotone" />}
        title="History"
        searchPlaceholder="Search Order Number or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <HistoryDateRange
        datePreset={datePreset}
        onPresetChange={setDatePreset}
        onCustomRangeChange={setCustomDateRange}
      />

      <HistoryFilters
        selectedType={selectedType}
        selectedStatus={selectedStatus}
        selectedPaymentStatus={selectedPaymentStatus}
        onTypeChange={setSelectedType}
        onStatusChange={setSelectedStatus}
        onPaymentStatusChange={setSelectedPaymentStatus}
      />

      <DataTable<Order>
        columns={HISTORY_COLUMNS}
        data={filteredItems}
        renderCell={renderCell}
        isLoading={isLoading}
        emptyContent="No orders found for selected filters"
        enablePagination={true}
        enableSorting={true}
        enableSearch={false}
        defaultRowsPerPage={20}
      />

      <OrderBillDrawer
        isOpen={isOpen}
        order={selectedOrder}
        onOpenChange={onOpenChange}
      />
    </div>
  )
}
