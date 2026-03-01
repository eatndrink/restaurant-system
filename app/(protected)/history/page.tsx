"use client"

import type { Order } from "@/lib/shared/types"

import { useCallback, useMemo } from "react"
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react"

import { useHistoryPage, useHistoryDrawer } from "@/lib/client/hooks/history"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { DataTable } from "@/components/ui/data-table"
import { HistoryFilters, HistoryDateRange, OrderBillDrawer } from "@/components/pos/history"
import { renderOrderCell } from "@/components/pos/history/components/columns"
import { HISTORY_COLUMNS } from "@/lib/shared/constants/history.constants"

export default function HistoryPage() {
  const {
    datePreset,
    calendarRange,
    handlePresetChange,
    handleCalendarChange,
    selectedTypes,
    setSelectedTypes,
    selectedStatus,
    setSelectedStatus,
    selectedPaymentStatus,
    setSelectedPaymentStatus,
    searchQuery,
    setSearchQuery,
    filteredItems,
    isLoading,
  } = useHistoryPage()

  const { selectedOrder, isOpen, onOpenChange, openView } = useHistoryDrawer()

  const renderCell = useCallback(
    (order: Order, columnKey: string) => renderOrderCell(order, columnKey, openView),
    [openView]
  )

  const topContent = useMemo(() => (
    <div className="flex gap-3 items-center w-full">
      <HistoryFilters
        selectedTypes={selectedTypes}
        selectedStatus={selectedStatus}
        selectedPaymentStatus={selectedPaymentStatus}
        onTypesChange={setSelectedTypes}
        onStatusChange={setSelectedStatus}
        onPaymentStatusChange={setSelectedPaymentStatus}
      />
      <HistoryDateRange
        datePreset={datePreset}
        calendarRange={calendarRange}
        onPresetChange={handlePresetChange}
        onCalendarChange={handleCalendarChange}
      />
    </div>
  ), [datePreset, calendarRange, handlePresetChange, handleCalendarChange, selectedTypes, selectedStatus, selectedPaymentStatus, setSelectedTypes, setSelectedStatus, setSelectedPaymentStatus])

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<ClockCounterClockwiseIcon size={32} weight="duotone" />}
        title="History"
        searchPlaceholder="Search Order Number or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <DataTable<Order>
        hoverable
        columns={HISTORY_COLUMNS}
        data={filteredItems}
        renderCell={renderCell}
        isLoading={isLoading}
        emptyContent="No orders found for selected filters"
        enablePagination={true}
        enableSorting={true}
        enableSearch={false}
        defaultRowsPerPage={20}
        topContent={topContent}
      />

      <OrderBillDrawer
        isOpen={isOpen}
        order={selectedOrder}
        onOpenChange={onOpenChange}
      />
    </div>
  )
}
