"use client"

import type { InventoryLogItem, InventoryLogType, DailyInventoryItem } from "@/lib/shared/types"
import type { StockLogsView } from "@/lib/shared/constants/stock-logs.constants"
import type { DateValue } from "@internationalized/date"
import type { SessionViewMode } from "@/lib/shared/constants/session-view.constants"

import { useState, useCallback, useEffect, useMemo } from "react"
import { Tab, Tabs } from "@heroui/tabs"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Select, SelectItem } from "@heroui/select"
import { DatePicker } from "@heroui/date-picker"
import { getLocalTimeZone, parseDate, today } from "@internationalized/date"
import { ClockCounterClockwiseIcon, ChartBarIcon, LockIcon, TagIcon, PrinterIcon } from "@phosphor-icons/react"

import { useStockLogsTab } from "@/lib/client/hooks/inventory/useStockLogsTab"
import { DataTable } from "@/components/ui/data-table"
import { SessionPicker } from "@/components/pos/ui/SessionPicker"
import { STOCK_LOG_COLUMNS, DAILY_REPORT_COLUMNS, INVENTORY_LOG_TYPE_LABELS } from "@/lib/shared/constants/stock-logs.constants"
import { SESSION_VIEW_LABELS } from "@/lib/shared/constants/session-view.constants"
import { renderLogCell, renderReportCell } from "@/components/pos/inventory/components/StockLogsColumns"
import { ReportCategoryDrawer } from "@/components/pos/inventory/components/ReportCategoryDrawer"
import { IngredientReportDialog } from "@/components/pos/reports/IngredientReportDialog"
import { useAuthStore } from "@/lib/client/stores/auth.store"

interface StockLogsTabProps {
    searchQuery: string
}

export function StockLogsTab({ searchQuery }: StockLogsTabProps) {
    const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false)
    const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false)
    const tenantName = useAuthStore(state => state.currentTenant?.name) || ''

    const {
        activeView,
        setActiveView,
        selectedType,
        setSelectedType,
        setSearchQuery,
        logs,
        logsTotal,
        isLoadingLogs,
        reportItems,
        report,
        isLoadingReport,
        viewMode,
        setViewMode,
        hasOpenSession,
        isHistoryMode,
        isCurrentSessionLoading,
        showNoOpenSessionNotice,
        selectedDate,
        setSelectedDate,
        setSelectedSessionKey,
        selectedPickerKey,
        shouldShowSessionPicker,
        sessionOptions,
    } = useStockLogsTab()

    // Sync external search query with hook
    useEffect(() => {
        setSearchQuery(searchQuery)
    }, [searchQuery, setSearchQuery])

    const dateValue = useMemo(() => {
        try {
            return parseDate(selectedDate)
        } catch {
            return today(getLocalTimeZone())
        }
    }, [selectedDate])

    const handleDateChange = useCallback((value: DateValue | null) => {
        if (value) {
            setSelectedDate(value.toString())
        }
    }, [setSelectedDate])

    const handleViewModeChange = useCallback((mode: SessionViewMode) => {
        setViewMode(mode)
    }, [setViewMode])

    const renderLog = useCallback(
        (log: InventoryLogItem, columnKey: string) => renderLogCell(log, columnKey),
        []
    )

    const renderReport = useCallback(
        (item: DailyInventoryItem, columnKey: string) => renderReportCell(item, columnKey),
        []
    )

    const logTypeOptions = [
        { key: 'ALL', label: 'All Types' },
        ...Object.entries(INVENTORY_LOG_TYPE_LABELS).map(([key, label]) => ({ key, label })),
    ]

    const logsTopContent = useMemo(() => (
        <div className="flex items-center gap-3 w-full">
            <Select
                size="sm"
                radius="lg"
                variant="flat"
                label="Type"
                className="max-w-[160px]"
                selectedKeys={[selectedType]}
                onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as InventoryLogType | 'ALL'
                    setSelectedType(selected)
                }}
            >
                {logTypeOptions.map((opt) => (
                    <SelectItem key={opt.key}>{opt.label}</SelectItem>
                ))}
            </Select>
            <div className="flex-1" />
            <Chip size="sm" variant="flat" color="default">
                {logsTotal} {logsTotal === 1 ? 'entry' : 'entries'} {isHistoryMode ? `on ${selectedDate}` : 'in active session'}
            </Chip>
        </div>
    ), [selectedType, setSelectedType, logsTotal, logTypeOptions, selectedDate, isHistoryMode])

    const reportTopContent = useMemo(() => (
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
                {report?.isClosed ? (
                  <Chip size="sm" variant="flat" color="success" startContent={<LockIcon size={14} />}>
                    Date closed
                  </Chip>
                ) : (
                  <Chip size="sm" variant="flat" color="warning">
                    Date open
                  </Chip>
                )}
            </div>
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    radius="lg"
                    variant="flat"
                    startContent={<PrinterIcon size={14} />}
                    onPress={() => setIsPrintDialogOpen(true)}
                    isDisabled={reportItems.length === 0}
                >
                    Print
                </Button>
                <Button
                    size="sm"
                    radius="lg"
                    variant="flat"
                    startContent={<TagIcon size={14} />}
                    onPress={() => setIsCategoryDrawerOpen(true)}
                >
                    Report Categories
                </Button>
                <Chip size="sm" variant="flat" color="default">
                    {report?.sessionCount ?? 0} {report?.sessionCount === 1 ? 'session' : 'sessions'}
                </Chip>
            </div>
        </div>
    ), [report])

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-default-100">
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
                    <div className="flex items-center gap-3">
                        <DatePicker
                            aria-label="Daily report date"
                            size="sm"
                            radius="lg"
                            variant="flat"
                            value={dateValue}
                            maxValue={today(getLocalTimeZone())}
                            onChange={handleDateChange}
                            className="w-44"
                        />
                        {shouldShowSessionPicker && (
                            <SessionPicker
                                ariaLabel="Select session"
                                selectedKey={selectedPickerKey}
                                options={sessionOptions}
                                onChange={setSelectedSessionKey}
                            />
                        )}
                    </div>
                )}
            </div>

            {showNoOpenSessionNotice && (
                <div className="rounded-xl border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700">
                    No open session found. Showing history mode by business date.
                </div>
            )}

            <Tabs
                selectedKey={activeView}
                onSelectionChange={(key) => setActiveView(key as StockLogsView)}
                variant="light"
                size="sm"
                radius="lg"
                color="primary"
            >
                <Tab
                    key="logs"
                    title={
                        <div className="flex items-center gap-2">
                            <ClockCounterClockwiseIcon size={16} />
                            <span>Activity Log</span>
                        </div>
                    }
                />
                <Tab
                    key="report"
                    title={
                        <div className="flex items-center gap-2">
                            <ChartBarIcon size={16} />
                            <span>Daily Report</span>
                        </div>
                    }
                />
            </Tabs>

            {activeView === 'logs' && (
                isLoadingLogs ? (
                    <div className="flex items-center justify-center py-20">
                        <Spinner size="lg" label="Loading activity logs..." variant="wave" />
                    </div>
                ) : (
                    <DataTable<InventoryLogItem>
                        hoverable
                        columns={STOCK_LOG_COLUMNS}
                        data={logs}
                        renderCell={renderLog}
                        isLoading={isLoadingLogs || isCurrentSessionLoading}
                        emptyContent={isHistoryMode ? "No stock activity for the selected business date" : "No stock activity recorded in the active session"}
                        enablePagination={true}
                        enableSorting={true}
                        enableSearch={false}
                        defaultRowsPerPage={20}
                        topContent={logsTopContent}
                    />
                )
            )}

            {activeView === 'report' && (
                isLoadingReport ? (
                    <div className="flex items-center justify-center py-20">
                        <Spinner size="lg" label="Loading daily report..." variant="wave" />
                    </div>
                ) : reportItems.length === 0 ? (
                    <Card>
                        <CardBody className="py-8 text-center text-default-400">
                            No active ingredients found for the daily report.
                        </CardBody>
                    </Card>
                ) : (
                    <DataTable<DailyInventoryItem>
                        hoverable
                        columns={DAILY_REPORT_COLUMNS}
                        data={reportItems}
                        renderCell={renderReport}
                        isLoading={isLoadingReport || isCurrentSessionLoading}
                        emptyContent={isHistoryMode ? "No inventory data for the selected business date" : "No inventory data for the active session"}
                        enablePagination={true}
                        enableSorting={true}
                        enableSearch={false}
                        defaultRowsPerPage={50}
                        topContent={reportTopContent}
                    />
                )
            )}

            <ReportCategoryDrawer
                isOpen={isCategoryDrawerOpen}
                onOpenChange={() => setIsCategoryDrawerOpen(false)}
            />

            <IngredientReportDialog
                isOpen={isPrintDialogOpen}
                onOpenChange={setIsPrintDialogOpen}
                items={reportItems}
                tenantName={tenantName}
                date={report?.businessDate || selectedDate}
                sessionInfo={isHistoryMode
                    ? `All Sessions (${report?.sessionCount ?? 0})`
                    : 'Active Session'}
            />
        </div>
    )
}
