"use client"

import type { Order } from "@/lib/shared/types"

import { useState, useMemo, useCallback } from "react"
import { ClockCounterClockwiseIcon, FunnelIcon } from "@phosphor-icons/react"
import { Accordion, AccordionItem } from "@heroui/accordion"

import { useOrders } from "@/lib/client/queries/order.query"
import { useHistoryPage, useHistoryDrawer } from "@/lib/client/hooks/history"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { DataTable } from "@/components/ui/data-table"
import { HistoryFilters, HistoryDateRange, OrderBillDrawer } from "@/components/pos/history"
import { renderOrderCell } from "@/components/pos/history/components/columns"
import { HISTORY_COLUMNS, DATE_PRESETS, HISTORY_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "@/lib/shared/constants/history.constants"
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
    if (datePreset === 'custom') {
      return getDatePreset('last7days')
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

  const filterSummary = useMemo(() => {
    const parts: string[] = []

    const presetLabel = DATE_PRESETS.find(p => p.key === datePreset)?.label
    parts.push(presetLabel ?? 'Custom Range')

    if (selectedType !== "ALL") parts.push(ORDER_TYPE_LABELS[selectedType])
    if (selectedStatus !== "ALL") parts.push(HISTORY_STATUS_OPTIONS.find(o => o.key === selectedStatus)?.label ?? selectedStatus)
    if (selectedPaymentStatus !== "ALL") parts.push(PAYMENT_STATUS_OPTIONS.find(o => o.key === selectedPaymentStatus)?.label ?? selectedPaymentStatus)

    return parts.join(" · ")
  }, [datePreset, selectedType, selectedStatus, selectedPaymentStatus])

  const renderCell = useCallback(
    (order: Order, columnKey: string) => renderOrderCell(order, columnKey, openView),
    [openView]
  )

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<ClockCounterClockwiseIcon size={32} weight="duotone" />}
        title="History"
        searchPlaceholder="Search Order Number or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <Accordion
        variant="splitted"
        defaultExpandedKeys={["filters"]}
        className="px-0"
        isCompact
      >
        <AccordionItem
          key="filters"
          aria-label="Filters"
          title={
            <div className="flex items-center gap-3">
              <span className="font-medium">Filters</span>
              <span className="text-sm text-default-400">{filterSummary}</span>
            </div>
          }
          startContent={<FunnelIcon size={20} weight="duotone" className="text-default-500" />}
        >
          <div className="space-y-4 pb-2">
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
          </div>
        </AccordionItem>
      </Accordion>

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
