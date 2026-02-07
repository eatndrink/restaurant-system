import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

type DrawerMode = 'view' | 'edit' | 'create'

interface Ingredient {
  id: string
  name: string
}

export function useIngredientDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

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

  return {
    mode,
    selectedIngredient,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
  }
}
