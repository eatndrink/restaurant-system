"use client"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { IngredientForm } from "./IngredientForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

type DrawerMode = 'view' | 'edit' | 'create'

interface Ingredient {
  id: string
  name: string
}

interface IngredientDrawerProps {
  mode: DrawerMode
  ingredient: Ingredient | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (ingredient: Ingredient) => void
  isLoading?: boolean
}

export function IngredientDrawer({
  mode,
  ingredient,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  isLoading,
}: IngredientDrawerProps) {
  const getTitle = () => {
    if (mode === 'view') return 'Ingredient Details'
    if (mode === 'edit') return 'Edit Ingredient'
    return 'Create Ingredient'
  }

  const handleSubmit = async () => {
    // Placeholder — CRUD mutations will be wired in a future iteration
  }

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="md"
      placement="right"
      onClose={resetState}
    >
      <DrawerContent>
        {() => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
              <h2 className="text-xl font-bold">{getTitle()}</h2>
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && ingredient && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-default-500">Name</p>
                    <p className="text-sm font-semibold">{ingredient.name}</p>
                  </div>

                  <p className="text-sm text-default-400">
                    Full ingredient details will be available after schema implementation.
                  </p>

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
                        isLoading={isLoading}
                        radius="lg"
                        startContent={<TrashIcon size={16} />}
                      >
                        Delete
                      </Button>
                    </PermissionGate>
                  </div>
                </div>
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div className="max-w-xl mx-auto w-full">
                  <IngredientForm
                    initialData={mode === 'edit' ? ingredient || undefined : undefined}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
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
