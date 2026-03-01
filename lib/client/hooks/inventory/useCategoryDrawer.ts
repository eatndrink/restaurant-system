import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

import { useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/lib/client/queries/category.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useCategoryDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const openView = (category: Category) => {
    setSelectedCategory(category)
    setMode('view')
    onOpen()
  }

  const openEdit = (category: Category) => {
    setSelectedCategory(category)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedCategory(null)
    setMode('create')
    onOpen()
  }

  const resetState = () => {
    setSelectedCategory(null)
    setMode('view')
  }

  const handleCreate = async (data: CreateCategoryRequest) => {
    await createMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateCategoryRequest) => {
    await updateMutation.mutateAsync({ id, data })
  }

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id)
  }

  return {
    mode,
    selectedCategory,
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
