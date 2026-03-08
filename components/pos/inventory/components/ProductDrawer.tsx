"use client"

import type { Product, Category, Variant, Ingredient, CreateProductRequest, UpdateProductRequest } from "@/lib/shared/types"

import { useRef } from "react"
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
  onCreate?: (data: CreateProductRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateProductRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
  categories: Category[]
  availableVariants: Variant[]
  availableIngredients?: Ingredient[]
}

export function ProductDrawer({
  mode,
  product,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  onCreate,
  onUpdate,
  onDelete,
  isLoading,
  categories,
  availableVariants,
  availableIngredients,
}: ProductDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (data: CreateProductRequest | UpdateProductRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data as CreateProductRequest)
      } else if (mode === 'edit' && product) {
        await onUpdate?.(product.id, { ...data as UpdateProductRequest, updatedAt: product.updatedAt })
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!product) return
    if (confirm(`Are you sure you want to delete ${product.name}?`)) {
      try {
        await onDelete?.(product.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
    }
  }

  const getTitle = () => {
    if (mode === 'view') return 'Product Details'
    if (mode === 'edit') return 'Edit Product'
    return 'Create Product'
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
              {mode === 'view' && product && (
                <p className="text-sm text-default-500">{product.categoryName}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && product && (
                <ViewMode
                  product={product}
                  onEdit={onEdit}
                  onDelete={() => handleDelete(onClose)}
                  isLoading={isLoading}
                />
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div ref={bodyRef} className="max-w-xl mx-auto w-full">
                  <ProductForm
                    initialData={mode === 'edit' ? product || undefined : undefined}
                    onSubmit={(data) => handleSubmit(data, onClose)}
                    isLoading={isLoading}
                    isOpen={isOpen}
                    portalContainer={bodyRef.current}
                    categories={categories}
                    availableVariants={availableVariants}
                    availableIngredients={availableIngredients}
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
  product,
  onEdit,
  onDelete,
  isLoading,
}: {
  product: Product
  onEdit?: (product: Product) => void
  onDelete?: () => void
  isLoading?: boolean
}) {
  return (
    <div className="max-w-xl mx-auto w-full space-y-4">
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
          <p className="text-xs text-default-500">Availability</p>
          <Chip
            color={product.isAvailable ? "success" : "danger"}
            variant="flat"
            size="sm"
            className="mt-0.5"
          >
            {product.isAvailable ? "Available" : "Unavailable"}
          </Chip>
        </div>

        <div>
          <p className="text-xs text-default-500">Status</p>
          <Chip
            color={product.isActive ? "success" : "default"}
            variant="flat"
            size="sm"
            className="mt-0.5"
          >
            {product.isActive ? "Active" : "Inactive"}
          </Chip>
        </div>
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

      <div>
        <p className="text-xs text-default-500 mb-2">Variants ({product.variants.length})</p>
        {product.variants.length > 0 ? (
          <div className="space-y-2">
            {product.variants.map((v) => (
              <div
                key={v.id}
                className="p-3 rounded-lg bg-default-50 border border-default-100 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{v.variantName}</span>
                    {v.sku && (
                      <span className="text-xs font-mono text-default-400">{v.sku}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <CurrencyDollarIcon size={14} className="text-default-400" />
                      <span className="text-sm font-semibold">Rs. {v.price.toFixed(2)}</span>
                    </div>
                    <Chip
                      color={v.isAvailable ? "success" : "danger"}
                      variant="flat"
                      size="sm"
                    >
                      {v.isAvailable ? "Available" : "Unavailable"}
                    </Chip>
                  </div>
                </div>
                {v.ingredients && v.ingredients.length > 0 && (
                  <div className="pt-1 border-t border-default-100">
                    <p className="text-xs text-default-400 mb-1">Recipe</p>
                    <p className="text-xs text-default-600">
                      {v.ingredients.map((ing) =>
                        `${ing.ingredientName} (${ing.quantityNeeded} ${ing.usageUnit})`
                      ).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-default-400">No variants configured</p>
        )}
      </div>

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
