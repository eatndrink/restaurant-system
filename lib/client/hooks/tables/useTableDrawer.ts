import type { Table, CreateTableRequest, UpdateTableRequest } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

import { useCreateTable, useUpdateTable, useDeleteTable } from '@/lib/client/queries/table.query'

type DrawerMode = 'view' | 'edit' | 'create'

export function useTableDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const createMutation = useCreateTable()
  const updateMutation = useUpdateTable()
  const deleteMutation = useDeleteTable()

  const openView = (table: Table) => {
    setSelectedTable(table)
    setMode('view')
    onOpen()
  }

  const openEdit = (table: Table) => {
    setSelectedTable(table)
    setMode('edit')
    onOpen()
  }

  const openCreate = () => {
    setSelectedTable(null)
    setMode('create')
    onOpen()
  }

  const resetState = () => {
    setSelectedTable(null)
    setMode('view')
  }

  const handleCreate = async (data: CreateTableRequest) => {
    await createMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateTableRequest) => {
    await updateMutation.mutateAsync({ id, data })
  }

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id)
  }

  return {
    mode,
    selectedTable,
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
