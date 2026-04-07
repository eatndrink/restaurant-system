"use client"

import type { Order } from "@/lib/shared/types"

import { useCallback, useMemo } from "react"
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"

import { useHistoryPage, useHistoryDrawer } from "@/lib/client/hooks/history"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { SessionPicker } from "@/components/pos/ui/SessionPicker"
import { DataTable } from "@/components/ui/data-table"
import { HistoryFilters, HistoryDateRange, OrderBillDrawer } from "@/components/pos/history"
import { renderOrderCell } from "@/components/pos/history/components/columns"
import { HISTORY_COLUMNS } from "@/lib/shared/constants/history.constants"
import { SESSION_VIEW_LABELS } from "@/lib/shared/constants/session-view.constants"

export default function HistoryPage() {
  return (
    <PermissionGate
      permission="orders.read"
      fallback={
        <PermissionDeniedState
          title="History unavailable"
          description="You need order read access to review order history."
        />
      }
    >
      <HistoryPageContent />
    </PermissionGate>
  )
}

function HistoryPageContent() {
  const {
    viewMode,
    handleViewModeChange,
    hasOpenSession,
    isHistoryMode,
    showNoOpenSessionNotice,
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
    selectedSessionKey,
    handleSessionChange,
    shouldShowSessionPicker,
    sessionsForDate,
    isSessionLoading,
    isSessionsForDateLoading,
    filteredItems,
    isLoading,
    isFetching,
    refetch,
  } = useHistoryPage()

  const { selectedOrder, isOpen, onOpenChange, openView } = useHistoryDrawer()

  const renderCell = useCallback(
    (order: Order, columnKey: string) => renderOrderCell(order, columnKey, openView),
    [openView]
  )
  const sessionOptions = useMemo(
    () => [
      { key: 'ALL', label: 'All Sessions' },
      ...sessionsForDate.map((session) => ({
        key: session.id,
        label: `${new Date(session.openedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${session.status}`,
      })),
    ],
    [sessionsForDate]
  )

  const topContent = useMemo(() => (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex items-center gap-2 min-w-max">
        <HistoryFilters
          selectedTypes={selectedTypes}
          selectedStatus={selectedStatus}
          selectedPaymentStatus={selectedPaymentStatus}
          onTypesChange={setSelectedTypes}
          onStatusChange={setSelectedStatus}
          onPaymentStatusChange={setSelectedPaymentStatus}
        />

        <div className="flex items-center gap-1 p-1 rounded-xl bg-default-100 shrink-0">
          <Button
            size="sm"
            radius="lg"
            color={viewMode === 'ACTIVE_SESSION' ? 'primary' : 'default'}
            variant={viewMode === 'ACTIVE_SESSION' ? 'solid' : 'light'}
            isDisabled={!hasOpenSession}
            onPress={() => handleViewModeChange('ACTIVE_SESSION')}
          >
            {SESSION_VIEW_LABELS.ACTIVE_SESSION}
          </Button>
          <Button
            size="sm"
            radius="lg"
            color={viewMode === 'HISTORY_DATE' ? 'primary' : 'default'}
            variant={viewMode === 'HISTORY_DATE' ? 'solid' : 'light'}
            onPress={() => handleViewModeChange('HISTORY_DATE')}
          >
            {SESSION_VIEW_LABELS.HISTORY_DATE}
          </Button>
        </div>

        {isHistoryMode && (
          <HistoryDateRange
            datePreset={datePreset}
            calendarRange={calendarRange}
            onPresetChange={handlePresetChange}
            onCalendarChange={handleCalendarChange}
          />
        )}

        {isHistoryMode && shouldShowSessionPicker && (
          <SessionPicker
            ariaLabel="Select session"
            className="w-56"
            selectedKey={selectedSessionKey}
            options={sessionOptions}
            onChange={handleSessionChange}
          />
        )}

        {showNoOpenSessionNotice && (
          <div className="rounded-xl border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700 whitespace-nowrap">
            No open session found. Showing history mode by business date.
          </div>
        )}
      </div>
    </div>
  ), [
    viewMode,
    handleViewModeChange,
    hasOpenSession,
    isHistoryMode,
    showNoOpenSessionNotice,
    datePreset,
    calendarRange,
    handlePresetChange,
    handleCalendarChange,
    selectedTypes,
    selectedStatus,
    selectedPaymentStatus,
    setSelectedTypes,
    setSelectedStatus,
    setSelectedPaymentStatus,
    shouldShowSessionPicker,
    sessionsForDate,
    sessionOptions,
    selectedSessionKey,
    handleSessionChange
  ])

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<ClockCounterClockwiseIcon size={32} weight="duotone" />}
        title="History"
        searchPlaceholder="Search Order Number or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={() => refetch()}
        isRefreshing={isFetching && !isLoading}
      />

      <DataTable<Order>
        hoverable
        columns={HISTORY_COLUMNS}
        data={filteredItems}
        renderCell={renderCell}
        isLoading={isLoading || isSessionLoading || isSessionsForDateLoading}
        emptyContent={isHistoryMode ? "No orders found for selected history filters" : "No orders found for active session"}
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
