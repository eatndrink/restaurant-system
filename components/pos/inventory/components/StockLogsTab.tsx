"use client"

import type { InventoryLogItem, InventoryLogType, DailyInventoryItem } from "@/lib/shared/types"
import type { StockLogsView } from "@/lib/shared/constants/stock-logs.constants"

import { useCallback, useMemo } from "react"
import { Tab, Tabs } from "@heroui/tabs"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Select, SelectItem } from "@heroui/select"
import { CheckCircleIcon, ClockCounterClockwiseIcon, ChartBarIcon, LockIcon } from "@phosphor-icons/react"

import { useStockLogsTab } from "@/lib/client/hooks/inventory/useStockLogsTab"
import { useCloseDay } from "@/lib/client/queries/inventory-log.query"
import { DataTable } from "@/components/ui/data-table"
import { STOCK_LOG_COLUMNS, DAILY_REPORT_COLUMNS, INVENTORY_LOG_TYPE_LABELS } from "@/lib/shared/constants/stock-logs.constants"
import { renderLogCell, renderReportCell } from "@/components/pos/inventory/components/StockLogsColumns"

interface StockLogsTabProps {
    searchQuery: string
}

export function StockLogsTab({ searchQuery }: StockLogsTabProps) {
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
        today,
    } = useStockLogsTab()

    const closeDayMutation = useCloseDay()

    // Sync external search query with hook
    useMemo(() => {
        setSearchQuery(searchQuery)
    }, [searchQuery, setSearchQuery])

    const handleCloseDay = () => {
        closeDayMutation.mutate({ businessDate: today })
    }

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
                {logsTotal} {logsTotal === 1 ? 'entry' : 'entries'} today
            </Chip>
        </div>
    ), [selectedType, setSelectedType, logsTotal, logTypeOptions])

    const reportTopContent = useMemo(() => (
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
                {report?.isClosed ? (
                    <Chip size="sm" variant="flat" color="success" startContent={<LockIcon size={14} />}>
                        Day Closed {report.closedAt ? `at ${new Date(report.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                    </Chip>
                ) : (
                    <Chip size="sm" variant="flat" color="warning">
                        Day Open
                    </Chip>
                )}
            </div>
            {!report?.isClosed && (
                <Button
                    size="sm"
                    color="primary"
                    radius="lg"
                    variant="flat"
                    startContent={<CheckCircleIcon size={16} weight="duotone" />}
                    onPress={handleCloseDay}
                    isLoading={closeDayMutation.isPending}
                >
                    Close Day
                </Button>
            )}
        </div>
    ), [report, closeDayMutation.isPending, handleCloseDay])

    return (
        <div className="space-y-4">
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
                        isLoading={isLoadingLogs}
                        emptyContent="No stock activity recorded today"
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
                        isLoading={isLoadingReport}
                        emptyContent="No inventory data for today"
                        enablePagination={true}
                        enableSorting={true}
                        enableSearch={false}
                        defaultRowsPerPage={50}
                        topContent={reportTopContent}
                    />
                )
            )}
        </div>
    )
}
