"use client"

import type { DateValue } from "@internationalized/date"

import { useState, useCallback, useMemo } from "react"
import { BookOpenIcon, CaretLeftIcon, CaretRightIcon, ArrowUpIcon, ArrowDownIcon, WalletIcon, ChartLineUpIcon, ReceiptIcon, MoneyIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody, CardHeader } from "@heroui/card"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { DatePicker } from "@heroui/date-picker"
import { Select, SelectItem } from "@heroui/select"
import { today, getLocalTimeZone, parseDate } from "@internationalized/date"

import { useCashBook } from "@/lib/client/queries/expense.query"
import { useSessions } from "@/lib/client/queries/session.query"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from "@/lib/shared/constants/expense.constants"

function getLocalDateStr() {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi',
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

export default function CashBookPage() {
    const [selectedDate, setSelectedDate] = useState(() => getLocalDateStr())
    const [selectedSessionKey, setSelectedSessionKey] = useState<string>('AUTO')
    const { data: sessions = [] } = useSessions({ date: selectedDate })
    const resolvedSessionId = useMemo(() => {
        if (selectedSessionKey === 'AUTO') {
            return sessions.length === 1 ? sessions[0].id : undefined
        }
        return selectedSessionKey === 'ALL' ? undefined : selectedSessionKey
    }, [selectedSessionKey, sessions])
    const { data: cashBook, isLoading, error } = useCashBook(selectedDate, resolvedSessionId)

    const formatCurrency = (amount: number) =>
        `₨ ${amount.toLocaleString('en-PK')}`

    const isToday = selectedDate === getLocalDateStr()

    const dateValue = useMemo(() => {
        try {
            return parseDate(selectedDate)
        } catch {
            return today(getLocalTimeZone())
        }
    }, [selectedDate])
    const sessionOptions = useMemo(
        () => [
            { key: 'ALL', label: 'All Sessions' },
            ...sessions.map((session) => ({
                key: session.id,
                label: `${new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${session.status}`,
            })),
        ],
        [sessions]
    )

    const handleDateChange = useCallback((value: DateValue | null) => {
        if (value) {
            setSelectedDate(value.toString())
            setSelectedSessionKey('AUTO')
        }
    }, [])

    const shouldShowSessionPicker = sessions.length > 1

    if (isLoading) {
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
            <PageHeader
                icon={<BookOpenIcon size={32} weight="duotone" />}
                title="Daily Cash Book"
            />

            {/* Date Navigator */}
            <div className="flex items-center justify-between gap-4">
                <p className="text-default-500 text-sm font-medium">{formatDisplayDate(selectedDate)}</p>
                <div className="flex items-center gap-2">
                    <Button
                        isIconOnly
                        variant="flat"
                        size="sm"
                        radius="lg"
                        onPress={() => {
                            setSelectedDate(shiftDate(selectedDate, -1))
                            setSelectedSessionKey('AUTO')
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
                            setSelectedSessionKey('AUTO')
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
                                setSelectedDate(getLocalDateStr())
                                setSelectedSessionKey('AUTO')
                            }}
                        >
                            Today
                        </Button>
                    )}
                    {shouldShowSessionPicker && (
                        <Select
                            aria-label="Select session"
                            size="sm"
                            radius="lg"
                            variant="flat"
                            className="w-48"
                            selectedKeys={[selectedSessionKey === 'AUTO' ? 'ALL' : selectedSessionKey]}
                            onSelectionChange={(keys) => {
                                const key = Array.from(keys)[0]
                                if (typeof key === 'string') {
                                    setSelectedSessionKey(key)
                                }
                            }}
                        >
                            {sessionOptions.map((option) => (
                                <SelectItem key={option.key}>{option.label}</SelectItem>
                            ))}
                        </Select>
                    )}
                </div>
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
                                <p className="text-xl font-bold text-success">{formatCurrency(cashBook.income.totalRevenue)}</p>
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
                                <p className="text-xl font-bold text-danger">{formatCurrency(cashBook.expenses.totalExpenses)}</p>
                                <p className="text-xs text-default-400">{cashBook.expenses.items.length} entries</p>
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardBody className="gap-1">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${cashBook.summary.netProfitLoss >= 0 ? 'bg-success-100' : 'bg-danger-100'}`}>
                                        <ChartLineUpIcon size={14} className={cashBook.summary.netProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'} weight="bold" />
                                    </div>
                                    <span className="text-xs text-default-500">Net P&L</span>
                                </div>
                                <p className={`text-xl font-bold ${cashBook.summary.netProfitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                                    {formatCurrency(cashBook.summary.netProfitLoss)}
                                </p>
                                <Chip
                                    size="sm"
                                    variant="flat"
                                    color={cashBook.summary.netProfitLoss >= 0 ? 'success' : 'danger'}
                                >
                                    {cashBook.summary.netProfitLoss >= 0 ? 'Profit' : 'Loss'}
                                </Chip>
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
                                    {formatCurrency(cashBook.summary.cashInHand)}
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
                                            {formatCurrency(item.value)}
                                        </span>
                                    </div>
                                ))}

                                <Divider />

                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-sm">Total Revenue</span>
                                    <span className="font-bold text-success">
                                        {formatCurrency(cashBook.income.totalRevenue)}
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
                                                    {formatCurrency(item.total)}
                                                </span>
                                            </div>
                                        ))}

                                        <Divider />

                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm">Total Expenses</span>
                                            <span className="font-bold text-danger">
                                                {formatCurrency(cashBook.expenses.totalExpenses)}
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
                                        <ArrowUpIcon size={14} className="text-success" weight="bold" />
                                        <span className="text-sm text-default-500">Cash In:</span>
                                        <span className="font-semibold text-success">{formatCurrency(cashBook.summary.cashIn)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <ArrowDownIcon size={14} className="text-danger" weight="bold" />
                                        <span className="text-sm text-default-500">Cash Out:</span>
                                        <span className="font-semibold text-danger">{formatCurrency(cashBook.summary.cashOut)}</span>
                                    </div>
                                    <Divider orientation="vertical" className="h-6" />
                                    <div className="flex items-center gap-2">
                                        <WalletIcon size={14} className="text-primary" weight="bold" />
                                        <span className="text-sm text-default-500">In Register:</span>
                                        <span className={`font-bold ${cashBook.summary.cashInHand >= 0 ? 'text-primary' : 'text-danger'}`}>
                                            {formatCurrency(cashBook.summary.cashInHand)}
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
