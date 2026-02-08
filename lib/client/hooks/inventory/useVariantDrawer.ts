import type { Variant, CreateVariantRequest, UpdateVariantRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

import { useCreateVariant, useUpdateVariant, useDeleteVariant } from '@/lib/client/queries/variant.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useVariantDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const createMutation = useCreateVariant()
  const updateMutation = useUpdateVariant()
  const deleteMutation = useDeleteVariant()

  const openView = (variant: Variant) => {
    setSelectedVariant(variant)
    setMode('view')
    onOpen()
  }

  const openEdit = (variant: Variant) => {
    setSelectedVariant(variant)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedVariant(null)
    setMode('create')
    onOpen()
  }

  const resetState = () => {
    setSelectedVariant(null)
    setMode('view')
  }

  const handleCreate = async (data: CreateVariantRequest) => {
    await createMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateVariantRequest) => {
    await updateMutation.mutateAsync({ id, data })
  }

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id)
  }

  return {
    mode,
    selectedVariant,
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
