import type { Expense } from '@/lib/shared/types'
import type { CreateExpenseRequest, UpdateExpenseRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/modal'

import {
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
} from '@/lib/client/queries/expense.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useExpenseDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const createMutation = useCreateExpense()
  const updateMutation = useUpdateExpense()
  const deleteMutation = useDeleteExpense()

  const openView = (expense: Expense) => {
    setSelectedExpense(expense)
    setMode('view')
    onOpen()
  }

  const openEdit = (expense: Expense) => {
    setSelectedExpense(expense)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedExpense(null)
    setMode('create')
    onOpen()
  }

  const handleOpenChange = () => {
    const wasOpen = isOpen
    if (wasOpen) {
      onClose()
      setTimeout(() => {
        setSelectedExpense(null)
        setMode('view')
      }, 300)
    } else {
      onOpen()
    }
  }

  return {
    mode,
    selectedExpense,
    isOpen,
    onOpenChange: handleOpenChange,
    openView,
    openEdit,
    openCreate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    handleCreate: (data: CreateExpenseRequest) => createMutation.mutateAsync(data),
    handleUpdate: (id: string, data: UpdateExpenseRequest) =>
      updateMutation.mutateAsync({ id, data }),
    handleDelete: (id: string) => deleteMutation.mutateAsync(id),
  }
}
