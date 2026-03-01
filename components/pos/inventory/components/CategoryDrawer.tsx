"use client"

import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from "@/lib/shared/types"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { CategoryForm } from "./CategoryForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { CATEGORY_PERMISSIONS } from "@/lib/shared/utils/permissions"

type DrawerMode = 'view' | 'edit' | 'create'

interface CategoryDrawerProps {
  mode: DrawerMode
  category: Category | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (category: Category) => void
  onCreate?: (data: CreateCategoryRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateCategoryRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

export function CategoryDrawer({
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
}: CategoryDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (data: CreateCategoryRequest | UpdateCategoryRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data as CreateCategoryRequest)
      } else if (mode === 'edit' && category) {
        await onUpdate?.(category.id, data as UpdateCategoryRequest)
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!category) return
    if (confirm(`Are you sure you want to delete ${category.name}?`)) {
      try {
        await onDelete?.(category.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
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
                <ViewMode
                  category={category}
                  onEdit={onEdit}
                  onDelete={() => handleDelete(onClose)}
                  isLoading={isLoading}
                />
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div ref={bodyRef} className="max-w-xl mx-auto w-full">
                  <CategoryForm
                    initialData={mode === 'edit' ? category || undefined : undefined}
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
  category,
  onEdit,
  onDelete,
  isLoading,
}: {
  category: Category
  onEdit?: (category: Category) => void
  onDelete?: () => void
  isLoading?: boolean
}) {
  return (
    <div className="max-w-xl mx-auto w-full space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
          <p className="text-xs text-default-500">Slug</p>
          <p className="text-sm font-mono text-default-600">{category.slug}</p>
        </div>

        <div>
          <p className="text-xs text-default-500">Sort Order</p>
          <p className="text-sm font-semibold">{category.sortOrder}</p>
        </div>
      </div>

      <Divider />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-default-500">Products</p>
          <p className="text-sm font-semibold">{category.productCount}</p>
        </div>

        {category.image && (
          <div className="col-span-2">
            <p className="text-xs text-default-500 mb-1">Image</p>
            <div className="w-full h-32 rounded-xl bg-default-100 overflow-hidden">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      <Divider />

      <div className="flex justify-end gap-2">
        <PermissionGate permission={CATEGORY_PERMISSIONS.UPDATE}>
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

        <PermissionGate permission={CATEGORY_PERMISSIONS.DELETE}>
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
