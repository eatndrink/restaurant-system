"use client"

import { useState } from "react"
import { Card, CardBody } from "@heroui/card"
import { Input } from "@heroui/input"
import { Button } from "@heroui/button"
import { MagnifyingGlassIcon, ArrowFatLineUpIcon } from "@phosphor-icons/react"

import { useIngredients } from "@/lib/client/queries/ingredient.query"
import {
  useIngredientsView,
  useIngredientDrawer,
  useStockIntakeDrawer,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import {
  IngredientsTable,
  IngredientDrawer,
  StockIntakeDrawer,
} from "@/components/pos/inventory"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function IngredientsPage() {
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
    isOpen: isStockIntakeOpen,
    onOpen: openStockIntake,
    onOpenChange: onStockIntakeChange,
    handleSubmit: handleStockIntakeSubmit,
    isSubmitting: isStockIntakeSubmitting,
  } = useStockIntakeDrawer()

  const canCreate = hasPermission(INGREDIENT_PERMISSIONS.CREATE)
  const canUpdate = hasPermission(INGREDIENT_PERMISSIONS.UPDATE)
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
          <div className="flex items-center gap-2">
            {canUpdate && (
              <Button
                size="sm"
                variant="flat"
                color="secondary"
                radius="lg"
                startContent={<ArrowFatLineUpIcon size={16} weight="duotone" />}
                onPress={openStockIntake}
              >
                Stock Intake
              </Button>
            )}
            {canCreate && (
              <Button
                color="primary"
                radius="lg"
                className="font-semibold"
                onPress={openCreate}
              >
                Add Ingredient
              </Button>
            )}
          </div>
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

      <StockIntakeDrawer
        isOpen={isStockIntakeOpen}
        onOpenChange={onStockIntakeChange}
        availableIngredients={ingredientsData?.ingredients ?? []}
        onSubmit={handleStockIntakeSubmit}
        isLoading={isStockIntakeSubmitting}
      />
    </>
  )
}
