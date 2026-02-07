import type { Product } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

type DrawerMode = 'view' | 'edit' | 'create'

export function useProductDrawer() {
  const [mode, setMode] = useState<DrawerMode>('view')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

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

  return {
    mode,
    selectedProduct,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
  }
}
