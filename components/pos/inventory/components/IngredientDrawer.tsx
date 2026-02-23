"use client"

import type { Ingredient, CreateIngredientRequest, UpdateIngredientRequest } from "@/lib/shared/types"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { IngredientForm } from "./IngredientForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"
import { getStockLevel, STOCK_LEVEL_COLORS, STOCK_LEVEL_LABELS } from "@/lib/shared/constants/inventory.constants"

type DrawerMode = 'view' | 'edit' | 'create'

interface IngredientDrawerProps {
  mode: DrawerMode
  ingredient: Ingredient | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (ingredient: Ingredient) => void
  onCreate?: (data: CreateIngredientRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateIngredientRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

export function IngredientDrawer({
  mode,
  ingredient,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  onCreate,
  onUpdate,
  onDelete,
  isLoading,
}: IngredientDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (data: CreateIngredientRequest | UpdateIngredientRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data as CreateIngredientRequest)
      } else if (mode === 'edit' && ingredient) {
        await onUpdate?.(ingredient.id, data as UpdateIngredientRequest)
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!ingredient) return
    if (confirm(`Are you sure you want to delete ${ingredient.name}?`)) {
      try {
        await onDelete?.(ingredient.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
    }
  }

  const getTitle = () => {
    if (mode === 'view') return 'Ingredient Details'
    if (mode === 'edit') return 'Edit Ingredient'
    return 'Create Ingredient'
  }

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="xl"
      placement="right"
      onClose={resetState}
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
              <h2 className="text-xl font-bold">{getTitle()}</h2>
              {mode === 'view' && ingredient && (
                <p className="text-sm text-default-500">{ingredient.name}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && ingredient && (
                <ViewMode
                  ingredient={ingredient}
                  onEdit={onEdit}
                  onDelete={() => handleDelete(onClose)}
                  isLoading={isLoading}
                />
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div ref={bodyRef} className="max-w-xl mx-auto w-full">
                  <IngredientForm
                    initialData={mode === 'edit' ? ingredient || undefined : undefined}
                    onSubmit={(data) => handleSubmit(data, onClose)}
                    isLoading={isLoading}
                    portalContainer={bodyRef.current}
                  />
                </div>
              )}
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}

function ViewMode({
  ingredient,
  onEdit,
  onDelete,
  isLoading,
}: {
  ingredient: Ingredient
  onEdit?: (ingredient: Ingredient) => void
  onDelete?: () => void
  isLoading?: boolean
}) {
  const stockLevel = getStockLevel(ingredient.currentStock, ingredient.lowStockThreshold)
  const stockInIntakeUnits = ingredient.conversionRate > 0
    ? (ingredient.currentStock / ingredient.conversionRate).toFixed(2)
    : '—'

  return (
    <div className="max-w-xl mx-auto w-full space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-default-500">Name</p>
          <p className="text-lg font-bold">{ingredient.name}</p>
        </div>

        <div>
          <p className="text-xs text-default-500">Status</p>
          <Chip
            color={ingredient.isActive ? 'success' : 'default'}
            variant="flat"
            radius="lg"
            size="sm"
            className="mt-0.5"
          >
            {ingredient.isActive ? 'Active' : 'Inactive'}
          </Chip>
        </div>

        <div>
          <p className="text-xs text-default-500">Intake Unit</p>
          <p className="text-sm font-semibold">{ingredient.intakeUnit}</p>
        </div>

        <div>
          <p className="text-xs text-default-500">Usage Unit</p>
          <p className="text-sm font-semibold">{ingredient.usageUnit}</p>
        </div>
      </div>

      <Divider />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-default-500">Conversion Rate</p>
          <p className="text-sm font-semibold">
            1 {ingredient.intakeUnit} = {ingredient.conversionRate} {ingredient.usageUnit}
          </p>
        </div>

        <div>
          <p className="text-xs text-default-500">Current Stock</p>
          <p className="text-sm font-semibold">
            {ingredient.currentStock} {ingredient.usageUnit}
          </p>
          <p className="text-xs text-default-400">
            ~{stockInIntakeUnits} {ingredient.intakeUnit}
          </p>
        </div>

        <div>
          <p className="text-xs text-default-500">Low Stock Threshold</p>
          <p className="text-sm font-semibold">
            {ingredient.lowStockThreshold} {ingredient.usageUnit}
          </p>
        </div>

        <div>
          <p className="text-xs text-default-500">Stock Level</p>
          <Chip
            color={STOCK_LEVEL_COLORS[stockLevel]}
            variant="flat"
            radius="lg"
            size="sm"
            className="mt-0.5"
          >
            {STOCK_LEVEL_LABELS[stockLevel]}
          </Chip>
        </div>
      </div>

      <Divider />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {ingredient.costPerIntakeUnit !== null && (
          <div>
            <p className="text-xs text-default-500">Cost per Intake Unit</p>
            <p className="text-sm font-semibold">${ingredient.costPerIntakeUnit.toFixed(2)}</p>
          </div>
        )}

        {ingredient.supplier && (
          <div>
            <p className="text-xs text-default-500">Supplier</p>
            <p className="text-sm font-semibold">{ingredient.supplier}</p>
          </div>
        )}
      </div>

      <Divider />

      <div className="flex justify-end gap-2">
        <PermissionGate permission={INGREDIENT_PERMISSIONS.UPDATE}>
          <Button
            color="primary"
            variant="flat"
            size="sm"
            onPress={() => onEdit?.(ingredient)}
            radius="lg"
            startContent={<PencilSimpleIcon size={16} />}
          >
            Edit
          </Button>
        </PermissionGate>

        <PermissionGate permission={INGREDIENT_PERMISSIONS.DELETE}>
          <Button
            color="danger"
            variant="flat"
            size="sm"
            onPress={onDelete}
            isLoading={isLoading}
            radius="lg"
            startContent={<TrashIcon size={16} />}
          >
            Delete
          </Button>
        </PermissionGate>
      </div>
    </div>
  )
}
