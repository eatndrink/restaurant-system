import type { Ingredient, CreateIngredientRequest, UpdateIngredientRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

import { useCreateIngredient, useUpdateIngredient, useDeleteIngredient } from '@/lib/client/queries/ingredient.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useIngredientDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const createMutation = useCreateIngredient()
  const updateMutation = useUpdateIngredient()
  const deleteMutation = useDeleteIngredient()

  const openView = (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient)
    setMode('view')
    onOpen()
  }

  const openEdit = (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedIngredient(null)
    setMode('create')
    onOpen()
  }

  const resetState = () => {
    setSelectedIngredient(null)
    setMode('view')
  }

  const handleCreate = async (data: CreateIngredientRequest) => {
    await createMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateIngredientRequest) => {
    await updateMutation.mutateAsync({ id, data })
  }

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id)
  }

  return {
    mode,
    selectedIngredient,
    isOpen,
    onOpenChange,
    resetState,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    openView,
    openEdit,
    openCreate,
    handleCreate,
    handleUpdate,
    handleDelete,
  }
}
