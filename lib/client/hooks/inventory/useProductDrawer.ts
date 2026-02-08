import type { Product, CreateProductRequest, UpdateProductRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

import { useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/lib/client/queries/product.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useProductDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const deleteMutation = useDeleteProduct()

  const openView = (product: Product) => {
    setSelectedProduct(product)
    setMode('view')
    onOpen()
  }

  const openEdit = (product: Product) => {
    setSelectedProduct(product)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedProduct(null)
    setMode('create')
    onOpen()
  }

  const resetState = () => {
    setSelectedProduct(null)
    setMode('view')
  }

  const handleCreate = async (data: CreateProductRequest) => {
    await createMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateProductRequest) => {
    await updateMutation.mutateAsync({ id, data })
  }

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id)
  }

  return {
    mode,
    selectedProduct,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
    handleCreate,
    handleUpdate,
    handleDelete,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
