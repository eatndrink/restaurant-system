"use client"

import type { Expense } from "@/lib/shared/types"
import type { DateValue } from "@internationalized/date"

import { useCallback, useMemo, useState } from "react"
import { MoneyIcon, PlusIcon } from "@phosphor-icons/react"
import { DatePicker } from "@heroui/date-picker"
import { Select, SelectItem } from "@heroui/select"
import { today, getLocalTimeZone, parseDate } from "@internationalized/date"

import { useExpenses, useExpenseCategories } from "@/lib/client/queries/expense.query"
import { useSessions } from "@/lib/client/queries/session.query"
import { useExpensesPage, useExpenseDrawer } from "@/lib/client/hooks/expenses"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { ExpenseFilters, ExpenseDrawer } from "@/components/pos/expenses"
import { renderExpenseCell } from "@/components/pos/expenses/components/columns"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { DataTable } from "@/components/ui/data-table"
import { EXPENSE_COLUMNS } from "@/lib/shared/constants/expense-columns.constants"
import { EXPENSE_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function ExpensesPage() {
    const { hasPermission } = usePermissions()
    const { data: categoriesData } = useExpenseCategories()
    const [selectedSessionKey, setSelectedSessionKey] = useState<string>('AUTO')

    const {
        selectedCategory,
        setSelectedCategory,
        selectedPaymentMethod,
        setSelectedPaymentMethod,
        selectedDate,
        setSelectedDate,
    } = useExpensesPage({ expenses: undefined, categories: categoriesData })

    const { data: sessions = [] } = useSessions({ date: selectedDate })
    const resolvedSessionId = useMemo(() => {
        if (selectedSessionKey === 'AUTO') {
            return sessions.length === 1 ? sessions[0].id : undefined
        }
        return selectedSessionKey === 'ALL' ? undefined : selectedSessionKey
    }, [selectedSessionKey, sessions])

    const { data: expensesData, isLoading } = useExpenses({
        sessionId: resolvedSessionId,
        startDate: selectedDate,
        endDate: selectedDate,
        limit: -1,
    })

    const { filteredExpenses, todayTotal } = useExpensesPage({
        expenses: expensesData?.expenses,
        categories: categoriesData,
    })

    const {
        mode,
        selectedExpense,
        isOpen,
        onOpenChange,
        isCreating,
        isUpdating,
        isDeleting,
        openView,
        openEdit,
        openCreate,
        handleCreate,
        handleUpdate,
        handleDelete,
    } = useExpenseDrawer()

    const canEdit = hasPermission(EXPENSE_PERMISSIONS.UPDATE)
    const canDelete = hasPermission(EXPENSE_PERMISSIONS.DELETE)
    const canCreate = hasPermission(EXPENSE_PERMISSIONS.CREATE)

    const handleDeleteWithConfirm = useCallback(async (expense: Expense) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            await handleDelete(expense.id)
        }
    }, [handleDelete])

    const renderCell = useCallback(
        (expense: Expense, columnKey: string) =>
            renderExpenseCell(expense, columnKey, {
                onView: openView,
                onEdit: openEdit,
                onDelete: handleDeleteWithConfirm,
                canEdit,
                canDelete,
            }),
        [openView, openEdit, handleDeleteWithConfirm, canEdit, canDelete]
    )

    const formatCurrency = (amount: number) =>
        `₨ ${amount.toLocaleString('en-PK')}`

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
            setSelectedSessionKey('AUTO')
        }
    }, [setSelectedDate])

    const shouldShowSessionPicker = sessions.length > 1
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

    const topContent = useMemo(() => (
        <div className="flex items-center justify-between gap-3 w-full">
            <ExpenseFilters
                categories={categoriesData || []}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                selectedPaymentMethod={selectedPaymentMethod}
                onPaymentMethodChange={setSelectedPaymentMethod}
            />

            <div className="flex items-center gap-3">
                <DatePicker
                    aria-label="Filter date"
                    size="sm"
                    radius="lg"
                    variant="flat"
                    value={dateValue}
                    maxValue={today(getLocalTimeZone())}
                    onChange={handleDateChange}
                    className="w-44"
                />
                {shouldShowSessionPicker && (
                    <Select
                        aria-label="Filter by session"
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
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-danger-50">
                    <span className="text-xs text-danger-500">Total:</span>
                    <span className="text-sm font-bold text-danger">
                        {formatCurrency(todayTotal)}
                    </span>
                </div>
            </div>
        </div>
    ), [
        categoriesData,
        selectedCategory,
        setSelectedCategory,
        selectedPaymentMethod,
        setSelectedPaymentMethod,
        dateValue,
        handleDateChange,
        todayTotal,
        shouldShowSessionPicker,
        selectedSessionKey,
        setSelectedSessionKey,
        sessionOptions
    ])

    return (
        <div className="space-y-4">
            <PageHeader
                icon={<MoneyIcon size={32} weight="duotone" />}
                title="Expenses"
                actionLabel={canCreate ? "Log Expense" : undefined}
                onAction={canCreate ? openCreate : undefined}
                actionIcon={<PlusIcon size={18} weight="bold" />}
            />

            <DataTable<Expense>
                hoverable
                columns={EXPENSE_COLUMNS}
                data={filteredExpenses}
                renderCell={renderCell}
                isLoading={isLoading}
                emptyContent="No expenses logged for this date"
                enablePagination={true}
                enableSorting={true}
                enableSearch={false}
                defaultRowsPerPage={15}
                topContent={topContent}
            />

            <ExpenseDrawer
                mode={mode}
                expense={selectedExpense}
                categories={categoriesData || []}
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                onEdit={openEdit}
                onCreate={async (data) => { await handleCreate(data) }}
                onUpdate={async (id, data) => { await handleUpdate(id, data) }}
                onDelete={async (id) => { await handleDelete(id) }}
                isLoading={isCreating || isUpdating || isDeleting}
            />
        </div>
    )
}
