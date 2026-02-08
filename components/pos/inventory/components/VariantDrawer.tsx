"use client"

import type { Variant, CreateVariantRequest, UpdateVariantRequest } from "@/lib/shared/types"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { VariantForm } from "./VariantForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { VARIANT_PERMISSIONS } from "@/lib/shared/utils/permissions"

type DrawerMode = 'view' | 'edit' | 'create'

interface VariantDrawerProps {
  mode: DrawerMode
  variant: Variant | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (variant: Variant) => void
  onCreate?: (data: CreateVariantRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateVariantRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

export function VariantDrawer({
  mode,
  variant,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  onCreate,
  onUpdate,
  onDelete,
  isLoading,
}: VariantDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (data: CreateVariantRequest | UpdateVariantRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data as CreateVariantRequest)
      } else if (mode === 'edit' && variant) {
        await onUpdate?.(variant.id, data as UpdateVariantRequest)
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!variant) return
    if (confirm(`Are you sure you want to delete ${variant.name}?`)) {
      try {
        await onDelete?.(variant.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
    }
  }

  const getTitle = () => {
    if (mode === 'view') return 'Variant Details'
    if (mode === 'edit') return 'Edit Variant'
    return 'Create Variant'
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
              {mode === 'view' && variant && (
                <p className="text-sm text-default-500">{variant.name}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && variant && (
                <ViewMode
                  variant={variant}
                  onEdit={onEdit}
                  onDelete={() => handleDelete(onClose)}
                  isLoading={isLoading}
                />
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div ref={bodyRef} className="max-w-xl mx-auto w-full">
                  <VariantForm
                    initialData={mode === 'edit' ? variant || undefined : undefined}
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
  variant,
  onEdit,
  onDelete,
  isLoading,
}: {
  variant: Variant
  onEdit?: (variant: Variant) => void
  onDelete?: () => void
  isLoading?: boolean
}) {
  return (
    <div className="max-w-xl mx-auto w-full space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-default-500">Name</p>
          <p className="text-lg font-bold">{variant.name}</p>
        </div>

        <div>
          <p className="text-xs text-default-500">Status</p>
          <Chip
            color={variant.isActive ? 'success' : 'default'}
            variant="flat"
            radius="lg"
            size="sm"
            className="mt-0.5"
          >
            {variant.isActive ? 'Active' : 'Inactive'}
          </Chip>
        </div>

        <div>
          <p className="text-xs text-default-500">Sort Order</p>
          <p className="text-sm font-semibold">{variant.sortOrder}</p>
        </div>
      </div>

      <Divider />

      <div className="flex justify-end gap-2">
        <PermissionGate permission={VARIANT_PERMISSIONS.UPDATE}>
          <Button
            color="primary"
            variant="flat"
            size="sm"
            onPress={() => onEdit?.(variant)}
            radius="lg"
            startContent={<PencilSimpleIcon size={16} />}
          >
            Edit
          </Button>
        </PermissionGate>

        <PermissionGate permission={VARIANT_PERMISSIONS.DELETE}>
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
