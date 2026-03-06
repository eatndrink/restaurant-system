import type { ExpenseCategory } from '@/lib/shared/types'
import type { CreateExpenseCategoryRequest, UpdateExpenseCategoryRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/modal'

import {
  useCreateExpenseCategory,
  useUpdateExpenseCategory,
  useDeleteExpenseCategory,
} from '@/lib/client/queries/expense.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useExpenseCategoryDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const createMutation = useCreateExpenseCategory()
  const updateMutation = useUpdateExpenseCategory()
  const deleteMutation = useDeleteExpenseCategory()

  const openView = (category: ExpenseCategory) => {
    setSelectedCategory(category)
    setMode('view')
    onOpen()
  }

  const openEdit = (category: ExpenseCategory) => {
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
    setTimeout(() => {
      setSelectedCategory(null)
      setMode('view')
    }, 300)
  }

  const handleOpenChange = () => {
    const wasOpen = isOpen
    if (wasOpen) {
      onClose()
      resetState()
    } else {
      onOpen()
    }
  }

  return {
    mode,
    selectedCategory,
    isOpen,
    onOpenChange: handleOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    handleCreate: (data: CreateExpenseCategoryRequest) => createMutation.mutateAsync(data),
    handleUpdate: (id: string, data: UpdateExpenseCategoryRequest) =>
      updateMutation.mutateAsync({ id, data }),
    handleDelete: (id: string) => deleteMutation.mutateAsync(id),
  }
}
