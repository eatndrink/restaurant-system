"use client"

import type { ExpenseCategory, CreateExpenseCategoryRequest, UpdateExpenseCategoryRequest } from "@/lib/shared/types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { ExpenseCategoryForm } from "./ExpenseCategoryForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { EXPENSE_PERMISSIONS } from "@/lib/shared/utils/permissions"

type DrawerMode = 'view' | 'edit' | 'create'

interface ExpenseCategoryDrawerProps {
  mode: DrawerMode
  category: ExpenseCategory | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (category: ExpenseCategory) => void
  onCreate?: (data: CreateExpenseCategoryRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateExpenseCategoryRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

export function ExpenseCategoryDrawer({
  mode,
  category,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  onCreate,
  onUpdate,
  onDelete,
  isLoading,
}: ExpenseCategoryDrawerProps) {
  const handleSubmit = async (data: CreateExpenseCategoryRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data)
      } else if (mode === 'edit' && category) {
        await onUpdate?.(category.id, data)
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!category) return
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      try {
        await onDelete?.(category.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
    }
  }

  const handleToggleActive = async (onClose: () => void) => {
    if (!category) return
    try {
      await onUpdate?.(category.id, { isActive: !category.isActive })
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const getTitle = () => {
    if (mode === 'view') return 'Category Details'
    if (mode === 'edit') return 'Edit Category'
    return 'Create Category'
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
        {(onClose) => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
              <h2 className="text-xl font-bold">{getTitle()}</h2>
              {mode === 'view' && category && (
                <p className="text-sm text-default-500">{category.name}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && category && (
                <div className="max-w-xl mx-auto w-full space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-default-500">Name</p>
                      <p className="text-lg font-bold">{category.name}</p>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Status</p>
                      <Chip
                        color={category.isActive ? 'success' : 'default'}
                        variant="flat"
                        radius="lg"
                        size="sm"
                        className="mt-0.5"
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </Chip>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Type</p>
                      <Chip
                        color={category.isDefault ? 'primary' : 'default'}
                        variant="flat"
                        radius="lg"
                        size="sm"
                        className="mt-0.5"
                      >
                        {category.isDefault ? 'Default' : 'Custom'}
                      </Chip>
                    </div>
                  </div>

                  <Divider />

                  <div className="flex justify-end gap-2">
                    <PermissionGate permission={EXPENSE_PERMISSIONS.UPDATE}>
                      <Button
                        variant="flat"
                        size="sm"
                        radius="lg"
                        color={category.isActive ? 'warning' : 'success'}
                        onPress={() => handleToggleActive(onClose)}
                        isLoading={isLoading}
                      >
                        {category.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        color="primary"
                        variant="flat"
                        size="sm"
                        onPress={() => onEdit?.(category)}
                        radius="lg"
                        startContent={<PencilSimpleIcon size={16} />}
                      >
                        Edit
                      </Button>
                    </PermissionGate>

                    <PermissionGate permission={EXPENSE_PERMISSIONS.DELETE}>
                      <Button
                        color="danger"
                        variant="flat"
                        size="sm"
                        onPress={() => handleDelete(onClose)}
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
                  <ExpenseCategoryForm
                    initialData={mode === 'edit' ? category || undefined : undefined}
                    onSubmit={(data) => handleSubmit(data, onClose)}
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
