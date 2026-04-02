"use client"

import { useState } from "react"
import { Card, CardBody } from "@heroui/card"
import { Input } from "@heroui/input"
import { Button, ButtonGroup } from "@heroui/button"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown"
import {
  MagnifyingGlassIcon,
  UploadSimpleIcon,
  DownloadSimpleIcon,
  CaretDownIcon,
} from "@phosphor-icons/react"

import { useIngredients } from "@/lib/client/queries/ingredient.query"
import {
  useIngredientsView,
  useIngredientDrawer,
  useIngredientBulkImport,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import {
  IngredientsTable,
  IngredientDrawer,
} from "@/components/pos/inventory"
import { BulkImportDrawer } from "@/components/pos/ui/BulkImportDrawer"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function IngredientsPage() {
  return (
    <PermissionGate
      permission={INGREDIENT_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Ingredients unavailable"
          description="You need ingredient read access to view stock and ingredient data."
        />
      }
    >
      <IngredientsPageContent />
    </PermissionGate>
  )
}

function IngredientsPageContent() {
  const { hasPermission } = usePermissions()
  const [searchQuery, setSearchQuery] = useState("")

  const { data: ingredientsData, isLoading, error } = useIngredients()

  const {
    selectedStockLevel,
    selectedActive,
    filteredIngredients,
    setSelectedStockLevel,
    setSelectedActive,
  } = useIngredientsView({ ingredients: ingredientsData?.ingredients, searchQuery })

  const {
    mode,
    selectedIngredient,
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
  } = useIngredientDrawer()

  const {
    isOpen: isBulkOpen,
    onOpenChange: onBulkOpenChange,
    onOpen: openBulkImport,
    handleDownloadTemplate,
    handleValidate,
    handleCommit,
    handleExport,
    headers: bulkHeaders,
  } = useIngredientBulkImport()

  const canCreate = hasPermission(INGREDIENT_PERMISSIONS.CREATE)
  const ingredientLoading = isCreating || isUpdating || isDeleting

  if (error) {
    return (
      <Card>
        <CardBody className="py-8 text-center text-danger">
          Failed to load ingredients. Please try again later.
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
              placeholder="Search ingredients..."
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
            <ButtonGroup variant="flat" radius="lg">
              <Button
                color="primary"
                className="font-semibold"
                onPress={openCreate}
              >
                Add Ingredient
              </Button>
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Button
                    isIconOnly
                    color="primary"
                  >
                    <CaretDownIcon size={16} weight="bold" />
                  </Button>
                </DropdownTrigger>
                <DropdownMenu aria-label="Bulk actions">
                  <DropdownItem
                    key="import"
                    startContent={<UploadSimpleIcon size={16} />}
                    onPress={openBulkImport}
                  >
                    Import from CSV
                  </DropdownItem>
                  <DropdownItem
                    key="export"
                    startContent={<DownloadSimpleIcon size={16} />}
                    onPress={handleExport}
                  >
                    Export to CSV
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </ButtonGroup>
          )}
        </div>

        <IngredientsTable
          ingredients={filteredIngredients}
          isLoading={isLoading}
          selectedStockLevel={selectedStockLevel}
          onStockLevelChange={setSelectedStockLevel}
          selectedActive={selectedActive}
          onActiveChange={setSelectedActive}
          onView={openView}
        />
      </div>

      <IngredientDrawer
        mode={mode}
        ingredient={selectedIngredient}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        resetState={resetState}
        onEdit={openEdit}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        isLoading={ingredientLoading}
      />

      <BulkImportDrawer
        isOpen={isBulkOpen}
        onOpenChange={onBulkOpenChange}
        title="Bulk Import Ingredients"
        description="Create or update ingredients from a CSV file"
        headers={bulkHeaders}
        onDownloadTemplate={handleDownloadTemplate}
        onValidate={handleValidate}
        onCommit={handleCommit}
      />

    </>
  )
}
