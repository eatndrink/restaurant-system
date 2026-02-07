"use client"

import type { Product } from "@/lib/shared/types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon, CurrencyDollarIcon } from "@phosphor-icons/react"

import { ProductForm } from "./ProductForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { PRODUCT_PERMISSIONS } from "@/lib/shared/utils/permissions"

type DrawerMode = 'view' | 'edit' | 'create'

interface ProductDrawerProps {
  mode: DrawerMode
  product: Product | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (product: Product) => void
  isLoading?: boolean
}

export function ProductDrawer({
  mode,
  product,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  isLoading,
}: ProductDrawerProps) {
  const getTitle = () => {
    if (mode === 'view') return 'Product Details'
    if (mode === 'edit') return 'Edit Product'
    return 'Create Product'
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
              {mode === 'view' && product && (
                <p className="text-sm text-default-500">{product.categoryName}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && product && (
                <div className="space-y-4">
                  {product.image && (
                    <div className="w-full h-48 rounded-xl bg-default-100 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-default-500">Name</p>
                      <p className="text-sm font-semibold">{product.name}</p>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Category</p>
                      <Chip variant="flat" size="sm" className="mt-0.5">
                        {product.categoryName}
                      </Chip>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Price</p>
                      <div className="flex items-center gap-1">
                        <CurrencyDollarIcon size={14} className="text-default-400" />
                        <p className="text-sm font-semibold">{product.price.toFixed(2)}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Status</p>
                      <Chip
                        color={product.isAvailable ? "success" : "danger"}
                        variant="flat"
                        size="sm"
                        className="mt-0.5"
                      >
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </Chip>
                    </div>

                    {product.sku && (
                      <div>
                        <p className="text-xs text-default-500">SKU</p>
                        <p className="text-sm font-mono text-default-600">{product.sku}</p>
                      </div>
                    )}

                    {product.stockQuantity !== null && (
                      <div>
                        <p className="text-xs text-default-500">Stock</p>
                        <p className="text-sm font-semibold">{product.stockQuantity}</p>
                      </div>
                    )}
                  </div>

                  {product.description && (
                    <>
                      <Divider />
                      <div>
                        <p className="text-xs text-default-500 mb-1">Description</p>
                        <p className="text-sm text-default-700">{product.description}</p>
                      </div>
                    </>
                  )}

                  <Divider />

                  <div className="flex justify-end gap-2">
                    <PermissionGate permission={PRODUCT_PERMISSIONS.UPDATE}>
                      <Button
                        color="primary"
                        variant="flat"
                        size="sm"
                        onPress={() => onEdit?.(product)}
                        radius="lg"
                        startContent={<PencilSimpleIcon size={16} />}
                      >
                        Edit
                      </Button>
                    </PermissionGate>

                    <PermissionGate permission={PRODUCT_PERMISSIONS.DELETE}>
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
                  <ProductForm
                    initialData={mode === 'edit' ? product || undefined : undefined}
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
