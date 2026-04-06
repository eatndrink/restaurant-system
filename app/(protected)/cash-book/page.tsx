"use client"

import type { DateValue } from "@internationalized/date"
import type { SessionViewMode } from "@/lib/shared/constants/session-view.constants"

import { useState, useCallback, useMemo } from "react"
import { CaretLeftIcon, CaretRightIcon, ArrowUpIcon, ArrowDownIcon, WalletIcon, ReceiptIcon, MoneyIcon, PrinterIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody, CardHeader } from "@heroui/card"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { DatePicker } from "@heroui/date-picker"
import { today, getLocalTimeZone, parseDate } from "@internationalized/date"

import { useCashBook, useExpenses } from "@/lib/client/queries/expense.query"
import { useA4PrintFrame } from "@/components/pos/reports/A4PrintFrame"
import { CashBookReport } from "@/components/pos/reports/CashBookReport"
import { useFinancialVisibility } from "@/lib/client/hooks/useFinancialVisibility"
import { useSessionFilter } from "@/lib/client/hooks/useSessionFilter"
import { useSessionViewMode } from "@/lib/client/hooks/useSessionViewMode"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { AmountVisibilityToggle } from "@/components/pos/ui/AmountVisibilityToggle"
import { SessionPicker } from "@/components/pos/ui/SessionPicker"
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from "@/lib/shared/constants/expense.constants"
import { SESSION_VIEW_LABELS } from "@/lib/shared/constants/session-view.constants"
import { CASHBOOK_PERMISSIONS } from "@/lib/shared/utils/permissions"

function getLocalDateStr(timezone = 'Asia/Karachi') {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date())
}

function shiftDate(dateStr: string, days: number) {
    const d = new Date(dateStr + 'T12:00:00')
    d.setDate(d.getDate() + days)
    return d.toISOString().split('T')[0]
}

function formatDisplayDate(dateStr: string) {
    const d = new Date(dateStr + 'T12:00:00')
    return d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

function getDateStrInTimezone(date: Date, timezone = 'Asia/Karachi') {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(date)
}

export default function CashBookPage() {
    return (
        <PermissionGate
            permission={CASHBOOK_PERMISSIONS.READ}
            fallback={
                <PermissionDeniedState
                    title="Cash book unavailable"
                    description="You need cash book read access to view daily cash-book summaries."
                />
            }
        >
            <CashBookPageContent />
        </PermissionGate>
    )
}

function CashBookPageContent() {
    const { isAmountVisible } = useFinancialVisibility()
    const tenantTimezone = useAuthStore(state => state.tenantSettings?.timezone) || 'Asia/Karachi'
    const [selectedDate, setSelectedDate] = useState(() => getLocalDateStr(tenantTimezone))
    const {
        viewMode,
        setViewMode,
        currentSession,
        isCurrentSessionLoading,
        hasOpenSession,
        isHistoryMode,
    } = useSessionViewMode()
    const {
        setSelectedSessionKey,
        selectedPickerKey,
        resetSessionSelection,
        resolvedSessionId,
        shouldShowSessionPicker,
        sessionOptions,
    } = useSessionFilter({ params: { date: selectedDate }, enabled: isHistoryMode })

    const queryDate = useMemo(() => {
        if (viewMode === 'ACTIVE_SESSION' && currentSession) {
            return getDateStrInTimezone(new Date(currentSession.openedAt), tenantTimezone)
        }
        return selectedDate
    }, [viewMode, currentSession, selectedDate, tenantTimezone])

    const querySessionId = viewMode === 'ACTIVE_SESSION' ? currentSession?.id : resolvedSessionId
    const shouldFetchCashBook = !isCurrentSessionLoading && (
        viewMode === 'HISTORY_DATE' || Boolean(currentSession)
    )
    const { data: cashBook, isLoading, error } = useCashBook(queryDate, querySessionId, shouldFetchCashBook)
    const { data: expensesData } = useExpenses(
        { startDate: queryDate, endDate: queryDate, sessionId: querySessionId, limit: -1 },
        shouldFetchCashBook
    )

    const tenantName = useAuthStore(state => state.currentTenant?.name) || ''
    const { printContent } = useA4PrintFrame()

    const handlePrint = useCallback(() => {
        if (!cashBook) return
        const sessionInfo = cashBook.sessionId
            ? `Session`
            : `All Sessions (${cashBook.sessionCount || 0})`
        printContent(
            <CashBookReport
                data={{
                    tenantName,
                    date: formatDisplayDate(cashBook.date || queryDate),
                    sessionInfo,
                    income: cashBook.income,
                    expenses: expensesData?.expenses || [],
                    expenseTotals: cashBook.expenses,
                    summary: cashBook.summary,
                }}
            />
        )
    }, [cashBook, expensesData, tenantName, queryDate, printContent])

    const formatCurrency = (amount: number) =>
        `₨ ${amount.toLocaleString('en-PK')}`
    const formatSensitiveCurrency = (amount: number) =>
        isAmountVisible ? formatCurrency(amount) : '₨ ••••••'

    const isToday = selectedDate === getLocalDateStr(tenantTimezone)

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
            resetSessionSelection()
        }
    }, [resetSessionSelection])

    const handleViewModeChange = useCallback((mode: SessionViewMode) => {
        if (mode === 'ACTIVE_SESSION' && !hasOpenSession) {
            return
        }

        setViewMode(mode)

        if (mode === 'HISTORY_DATE') {
            resetSessionSelection()
        }
    }, [hasOpenSession, resetSessionSelection, setViewMode])

    const showNoOpenSessionNotice = !isCurrentSessionLoading && !hasOpenSession

    if (isLoading || isCurrentSessionLoading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <Spinner size="lg" label="Loading cash book..." variant="wave" />
            </div>
        )
    }

    if (error) {
        return (
            <Card>
                <CardBody className="py-8 text-center text-danger">
                    Failed to load cash book. Please try again later.
                </CardBody>
            </Card>
        )
    }

    return (
        <div className="space-y-4">
            {/* Date Navigator */}
            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-default-500 text-sm font-medium">
                        {formatDisplayDate(cashBook?.date || queryDate)}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            isIconOnly
                            variant="flat"
                            size="sm"
                            radius="lg"
                            isDisabled={!cashBook}
                            onPress={handlePrint}
                            aria-label="Print cash book"
                        >
                            <PrinterIcon size={18} />
                        </Button>
                        <AmountVisibilityToggle />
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
                    </div>
                </div>

                {showNoOpenSessionNotice && (
                    <div className="rounded-xl border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700">
                        No open session found. Showing history mode by business date.
                    </div>
                )}

                {isHistoryMode && (
                    <div className="flex items-center justify-end gap-2">
                        <Button
                            isIconOnly
                            variant="flat"
                            size="sm"
                            radius="lg"
                            onPress={() => {
                                setSelectedDate(shiftDate(selectedDate, -1))
                                resetSessionSelection()
                            }}
                        >
                            <CaretLeftIcon size={18} />
                        </Button>
                        <DatePicker
                            aria-label="Select date"
                            size="sm"
                            radius="lg"
                            variant="flat"
                            value={dateValue}
                            maxValue={today(getLocalTimeZone())}
                            onChange={handleDateChange}
                            className="w-44"
                        />
                        <Button
                            isIconOnly
                            variant="flat"
                            size="sm"
                            radius="lg"
                            isDisabled={isToday}
                            onPress={() => {
                                setSelectedDate(shiftDate(selectedDate, 1))
                                resetSessionSelection()
                            }}
                        >
                            <CaretRightIcon size={18} />
                        </Button>
                        {!isToday && (
                            <Button
                                variant="flat"
                                size="sm"
                                radius="lg"
                                onPress={() => {
                                    setSelectedDate(getLocalDateStr(tenantTimezone))
                                    resetSessionSelection()
                                }}
                            >
                                Today
                            </Button>
                        )}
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

            {cashBook && (
                <>
                    {/* Summary Cards Row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <Card shadow="sm">
                            <CardBody className="gap-1">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 rounded-lg bg-success-100">
                                        <ArrowUpIcon size={14} className="text-success-600" weight="bold" />
                                    </div>
                                    <span className="text-xs text-default-500">Total Revenue</span>
                                </div>
                                <p className="text-xl font-bold text-success">{formatSensitiveCurrency(cashBook.income.totalRevenue)}</p>
                                <p className="text-xs text-default-400">{cashBook.income.orderCount} orders</p>
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardBody className="gap-1">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 rounded-lg bg-danger-100">
                                        <ArrowDownIcon size={14} className="text-danger-600" weight="bold" />
                                    </div>
                                    <span className="text-xs text-default-500">Total Expenses</span>
                                </div>
                                <p className="text-xl font-bold text-danger">{formatSensitiveCurrency(cashBook.expenses.totalExpenses)}</p>
                                <p className="text-xs text-default-400">{cashBook.expenses.items.length} entries</p>
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardBody className="gap-1">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${cashBook.summary.cashOut > 0 ? 'bg-danger-100' : 'bg-default-100'}`}>
                                        <ArrowDownIcon size={14} className={cashBook.summary.cashOut > 0 ? 'text-danger-600' : 'text-default-500'} weight="bold" />
                                    </div>
                                    <span className="text-xs text-default-500">Cash Out</span>
                                </div>
                                <p className={`text-xl font-bold ${cashBook.summary.cashOut > 0 ? 'text-danger' : 'text-default-500'}`}>
                                    {formatSensitiveCurrency(cashBook.summary.cashOut)}
                                </p>
                                <p className="text-xs text-default-400">Cash expenses paid out</p>
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardBody className="gap-1">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${cashBook.summary.cashInHand >= 0 ? 'bg-primary-100' : 'bg-danger-100'}`}>
                                        <WalletIcon size={14} className={cashBook.summary.cashInHand >= 0 ? 'text-primary-600' : 'text-danger-600'} weight="bold" />
                                    </div>
                                    <span className="text-xs text-default-500">Cash in Hand</span>
                                </div>
                                <p className={`text-xl font-bold ${cashBook.summary.cashInHand >= 0 ? 'text-primary' : 'text-danger'}`}>
                                    {formatSensitiveCurrency(cashBook.summary.cashInHand)}
                                </p>
                                <p className="text-xs text-default-400">In register</p>
                            </CardBody>
                        </Card>
                    </div>

                    {/* Detailed Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Income Breakdown */}
                        <Card shadow="sm">
                            <CardHeader className="pb-0">
                                <div className="flex items-center gap-2">
                                    <ReceiptIcon size={20} className="text-success" weight="duotone" />
                                    <h2 className="text-base font-bold">Income Breakdown</h2>
                                </div>
                            </CardHeader>
                            <CardBody className="space-y-2">
                                {[
                                    { label: 'Cash Sales', value: cashBook.income.cash, color: 'bg-success' },
                                    { label: 'Card Sales', value: cashBook.income.card, color: 'bg-primary' },
                                    { label: 'Bank Transfer', value: cashBook.income.bankTransfer, color: 'bg-secondary' },
                                    { label: 'Digital Wallet', value: cashBook.income.digitalWallet, color: 'bg-warning' },
                                ].map((item) => (
                                    <div key={item.label} className="flex justify-between items-center py-1">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                            <span className="text-sm text-default-600">{item.label}</span>
                                        </div>
                                        <span className={`font-semibold text-sm ${item.value > 0 ? '' : 'text-default-300'}`}>
                                            {formatSensitiveCurrency(item.value)}
                                        </span>
                                    </div>
                                ))}

                                <Divider />

                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-sm">Total Revenue</span>
                                    <span className="font-bold text-success">
                                        {formatSensitiveCurrency(cashBook.income.totalRevenue)}
                                    </span>
                                </div>
                            </CardBody>
                        </Card>

                        {/* Expenses Breakdown */}
                        <Card shadow="sm">
                            <CardHeader className="pb-0">
                                <div className="flex items-center gap-2">
                                    <MoneyIcon size={20} className="text-danger" weight="duotone" />
                                    <h2 className="text-base font-bold">Expense Breakdown</h2>
                                </div>
                            </CardHeader>
                            <CardBody className="space-y-2">
                                {cashBook.expenses.items.length > 0 ? (
                                    <>
                                        {cashBook.expenses.items.map((item, i) => (
                                            <div key={i} className="flex justify-between items-center py-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-default-600">{item.categoryName}</span>
                                                    <Chip
                                                        size="sm"
                                                        variant="flat"
                                                        color={PAYMENT_METHOD_COLORS[item.paymentMethod] || 'default'}
                                                    >
                                                        {PAYMENT_METHOD_LABELS[item.paymentMethod] || item.paymentMethod}
                                                    </Chip>
                                                    {item.count > 1 && (
                                                        <span className="text-xs text-default-400">×{item.count}</span>
                                                    )}
                                                </div>
                                                <span className="font-semibold text-sm text-danger">
                                                    {formatSensitiveCurrency(item.total)}
                                                </span>
                                            </div>
                                        ))}

                                        <Divider />

                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm">Total Expenses</span>
                                            <span className="font-bold text-danger">
                                                {formatSensitiveCurrency(cashBook.expenses.totalExpenses)}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-6 text-default-300">
                                        <MoneyIcon size={32} weight="duotone" />
                                        <p className="text-sm mt-1">No expenses logged</p>
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    </div>

                    {/* Cash Flow Summary */}
                    <Card shadow="sm">
                        <CardBody>
                            <div className="flex items-center justify-between gap-6 flex-wrap">
                                <span className="text-xs text-default-500 uppercase tracking-wide font-semibold">Cash Flow</span>
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <WalletIcon size={14} className="text-warning" weight="bold" />
                                        <span className="text-sm text-default-500">Opening Cash:</span>
                                        <span className="font-semibold text-warning">{formatSensitiveCurrency(cashBook.summary.openingCash)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <ArrowUpIcon size={14} className="text-success" weight="bold" />
                                        <span className="text-sm text-default-500">Cash In:</span>
                                        <span className="font-semibold text-success">{formatSensitiveCurrency(cashBook.summary.cashIn)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <ArrowDownIcon size={14} className="text-danger" weight="bold" />
                                        <span className="text-sm text-default-500">Cash Out:</span>
                                        <span className="font-semibold text-danger">{formatSensitiveCurrency(cashBook.summary.cashOut)}</span>
                                    </div>
                                    <Divider orientation="vertical" className="h-6" />
                                    <div className="flex items-center gap-2">
                                        <WalletIcon size={14} className="text-primary" weight="bold" />
                                        <span className="text-sm text-default-500">In Register:</span>
                                        <span className={`font-bold ${cashBook.summary.cashInHand >= 0 ? 'text-primary' : 'text-danger'}`}>
                                            {formatSensitiveCurrency(cashBook.summary.cashInHand)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </>
            )}
        </div>
    )
}
