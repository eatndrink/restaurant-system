"use client"

import { useState } from "react"
import { Card, CardBody } from "@heroui/card"
import { Input } from "@heroui/input"
import { Button } from "@heroui/button"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { useCategories } from "@/lib/client/queries/category.query"
import {
  useCategoriesView,
  useCategoryDrawer,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import {
  CategoriesTable,
  CategoryDrawer,
} from "@/components/pos/inventory"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { CATEGORY_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function CategoriesPage() {
  return (
    <PermissionGate
      permission={CATEGORY_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Categories unavailable"
          description="You need product read access to view product categories."
        />
      }
    >
      <CategoriesPageContent />
    </PermissionGate>
  )
}

function CategoriesPageContent() {
  const { hasPermission } = usePermissions()
  const [searchQuery, setSearchQuery] = useState("")

  const { data: categoriesData, isLoading, error } = useCategories()

  const {
    selectedActive,
    filteredCategories,
    setSelectedActive,
  } = useCategoriesView({ categories: categoriesData?.categories, searchQuery })

  const {
    mode,
    selectedCategory,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
    handleCreate,
    handleUpdate,
    handleDelete,
    isCreating,
    isUpdating,
    isDeleting,
  } = useCategoryDrawer()

  const canCreate = hasPermission(CATEGORY_PERMISSIONS.CREATE)
  const categoryLoading = isCreating || isUpdating || isDeleting

  if (error) {
    return (
      <Card>
        <CardBody className="py-8 text-center text-danger">
          Failed to load categories. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search categories..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              startContent={<MagnifyingGlassIcon size={20} className="text-default-400" />}
              radius="lg"
              classNames={{
                input: "text-sm",
                inputWrapper: "bg-default-100"
              }}
            />
          </div>
          {canCreate && (
            <Button
              color="primary"
              radius="lg"
              className="font-semibold"
              onPress={openCreate}
            >
              Add Category
            </Button>
          )}
        </div>

        <CategoriesTable
          categories={filteredCategories}
          isLoading={isLoading}
          selectedActive={selectedActive}
          onActiveChange={setSelectedActive}
          onView={openView}
        />
      </div>

      <CategoryDrawer
        mode={mode}
        category={selectedCategory}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        resetState={resetState}
        onEdit={openEdit}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        isLoading={categoryLoading}
      />
    </>
  )
}
