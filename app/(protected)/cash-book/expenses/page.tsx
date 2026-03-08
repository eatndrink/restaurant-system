"use client"

import type { Expense } from "@/lib/shared/types"
import type { DateValue } from "@internationalized/date"
import type { SessionViewMode } from "@/lib/shared/constants/session-view.constants"

import { useCallback, useMemo } from "react"
import { PlusIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { DatePicker } from "@heroui/date-picker"
import { today, getLocalTimeZone, parseDate } from "@internationalized/date"

import { useExpenses, useExpenseCategories } from "@/lib/client/queries/expense.query"
import { useExpensesPage, useExpenseDrawer } from "@/lib/client/hooks/expenses"
import { useSessionFilter } from "@/lib/client/hooks/useSessionFilter"
import { useSessionViewMode } from "@/lib/client/hooks/useSessionViewMode"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { ExpenseFilters, ExpenseDrawer } from "@/components/pos/expenses"
import { renderExpenseCell } from "@/components/pos/expenses/components/columns"
import { SessionPicker } from "@/components/pos/ui/SessionPicker"
import { DataTable } from "@/components/ui/data-table"
import { EXPENSE_COLUMNS } from "@/lib/shared/constants/expense-columns.constants"
import { SESSION_VIEW_LABELS } from "@/lib/shared/constants/session-view.constants"
import { EXPENSE_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function ExpensesPage() {
    return (
        <PermissionGate
            permission={EXPENSE_PERMISSIONS.READ}
            fallback={
                <PermissionDeniedState
                    title="Expenses unavailable"
                    description="You need expense read access to view logged expenses."
                />
            }
        >
            <ExpensesPageContent />
        </PermissionGate>
    )
}

function ExpensesPageContent() {
    const { hasPermission } = usePermissions()
    const { data: categoriesData } = useExpenseCategories()

    const {
        selectedCategory,
        setSelectedCategory,
        selectedPaymentMethod,
        setSelectedPaymentMethod,
        selectedDate,
        setSelectedDate,
    } = useExpensesPage({ expenses: undefined, categories: categoriesData })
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

    const expenseQueryFilters = useMemo(() => {
        if (viewMode === 'ACTIVE_SESSION') {
            if (!currentSession) return undefined
            return {
                sessionId: currentSession.id,
                limit: -1,
            }
        }

        return {
            sessionId: resolvedSessionId,
            startDate: selectedDate,
            endDate: selectedDate,
            limit: -1,
        }
    }, [viewMode, currentSession, resolvedSessionId, selectedDate])

    const shouldFetchExpenses = !isCurrentSessionLoading && (
        viewMode === 'HISTORY_DATE' || Boolean(currentSession)
    )

    const { data: expensesData, isLoading: isExpensesLoading } = useExpenses(
        expenseQueryFilters,
        shouldFetchExpenses
    )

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
            resetSessionSelection()
        }
    }, [resetSessionSelection, setSelectedDate])

    const handleViewModeChange = useCallback((mode: SessionViewMode) => {
        if (mode === 'ACTIVE_SESSION' && !hasOpenSession) {
            return
        }

        setViewMode(mode)

        if (mode === 'HISTORY_DATE') {
            resetSessionSelection()
        }
    }, [hasOpenSession, resetSessionSelection, setViewMode])

    const emptyContent = viewMode === 'ACTIVE_SESSION'
        ? 'No expenses logged for the active session'
        : 'No expenses logged for this business date'

    const showNoOpenSessionNotice = !isCurrentSessionLoading && !hasOpenSession

    const topContent = useMemo(() => (
        <div className="flex flex-col gap-3 w-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <ExpenseFilters
                    categories={categoriesData || []}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    selectedPaymentMethod={selectedPaymentMethod}
                    onPaymentMethodChange={setSelectedPaymentMethod}
                />

                <div className="flex items-center gap-3">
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
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-danger-50">
                        <span className="text-xs text-danger-500">Total:</span>
                        <span className="text-sm font-bold text-danger">
                            {formatCurrency(todayTotal)}
                        </span>
                    </div>
                </div>
            </div>

            {showNoOpenSessionNotice && (
                <div className="rounded-xl border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700">
                    No open session found. Showing history mode by business date.
                </div>
            )}

            {isHistoryMode && (
                <div className="flex items-center justify-end gap-3">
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
                        <SessionPicker
                            ariaLabel="Filter by session"
                            selectedKey={selectedPickerKey}
                            options={sessionOptions}
                            onChange={setSelectedSessionKey}
                        />
                    )}
                </div>
            )}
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
        setSelectedSessionKey,
        selectedPickerKey,
        sessionOptions,
        viewMode,
        hasOpenSession,
        handleViewModeChange,
        isHistoryMode,
        showNoOpenSessionNotice,
    ])

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-end">
                {canCreate && (
                    <Button
                        size="sm"
                        color="primary"
                        radius="lg"
                        startContent={<PlusIcon size={18} weight="bold" />}
                        onPress={openCreate}
                    >
                        Log Expense
                    </Button>
                )}
            </div>

            <DataTable<Expense>
                hoverable
                columns={EXPENSE_COLUMNS}
                data={filteredExpenses}
                renderCell={renderCell}
                isLoading={isExpensesLoading || isCurrentSessionLoading}
                emptyContent={emptyContent}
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
