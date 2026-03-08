"use client"

import type { ExpenseCategory } from "@/lib/shared/types"

import { useCallback, useMemo } from "react"
import { PlusIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Switch } from "@heroui/switch"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { useExpenseCategories } from "@/lib/client/queries/expense.query"
import { useExpenseCategoriesPage, useExpenseCategoryDrawer } from "@/lib/client/hooks/expenses"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { ExpenseCategoryDrawer } from "@/components/pos/expenses"
import { renderExpenseCategoryCell } from "@/components/pos/expenses/components/expense-category-columns"
import { DataTable } from "@/components/ui/data-table"
import { EXPENSE_CATEGORY_COLUMNS } from "@/lib/shared/constants/expense-category-columns.constants"
import { EXPENSE_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function ExpenseCategoriesPage() {
  return (
    <PermissionGate
      permission={EXPENSE_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Expense categories unavailable"
          description="You need expense read access to view expense categories."
        />
      }
    >
      <ExpenseCategoriesPageContent />
    </PermissionGate>
  )
}

function ExpenseCategoriesPageContent() {
  const { hasPermission } = usePermissions()
  const { data: categoriesData, isLoading } = useExpenseCategories()

  const {
    searchQuery,
    setSearchQuery,
    showInactive,
    setShowInactive,
    filteredCategories,
  } = useExpenseCategoriesPage({ categories: categoriesData })

  const {
    mode,
    selectedCategory,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
    isCreating,
    isUpdating,
    isDeleting,
    handleCreate,
    handleUpdate,
    handleDelete,
  } = useExpenseCategoryDrawer()

  const canEdit = hasPermission(EXPENSE_PERMISSIONS.UPDATE)
  const canDelete = hasPermission(EXPENSE_PERMISSIONS.DELETE)
  const canCreate = hasPermission(EXPENSE_PERMISSIONS.CREATE)

  const handleDeleteWithConfirm = useCallback(async (category: ExpenseCategory) => {
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      await handleDelete(category.id)
    }
  }, [handleDelete])

  const renderCell = useCallback(
    (category: ExpenseCategory, columnKey: string) =>
      renderExpenseCategoryCell(category, columnKey, {
        onView: openView,
        onEdit: openEdit,
        onDelete: handleDeleteWithConfirm,
        canEdit,
        canDelete,
      }),
    [openView, openEdit, handleDeleteWithConfirm, canEdit, canDelete]
  )

  const topContent = useMemo(() => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Input
        placeholder="Search categories..."
        value={searchQuery}
        onValueChange={setSearchQuery}
        startContent={<MagnifyingGlassIcon size={16} className="text-default-400" />}
        size="sm"
        radius="lg"
        variant="flat"
        className="w-64"
        isClearable
        onClear={() => setSearchQuery("")}
      />
      <div className="flex items-center gap-3">
        <Switch
          size="sm"
          isSelected={showInactive}
          onValueChange={setShowInactive}
        >
          <span className="text-sm text-default-500">Show inactive</span>
        </Switch>
      </div>
    </div>
  ), [searchQuery, setSearchQuery, showInactive, setShowInactive])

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
            Add Category
          </Button>
        )}
      </div>

      <DataTable<ExpenseCategory>
        hoverable
        columns={EXPENSE_CATEGORY_COLUMNS}
        data={filteredCategories}
        renderCell={renderCell}
        isLoading={isLoading}
        emptyContent="No expense categories found"
        enablePagination={true}
        enableSorting={true}
        enableSearch={false}
        defaultRowsPerPage={15}
        topContent={topContent}
      />

      <ExpenseCategoryDrawer
        mode={mode}
        category={selectedCategory}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        resetState={resetState}
        onEdit={openEdit}
        onCreate={async (data) => { await handleCreate(data) }}
        onUpdate={async (id, data) => { await handleUpdate(id, data) }}
        onDelete={async (id) => { await handleDelete(id) }}
        isLoading={isCreating || isUpdating || isDeleting}
      />
    </div>
  )
}
