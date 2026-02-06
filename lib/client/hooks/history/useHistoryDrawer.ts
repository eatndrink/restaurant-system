import type { Order } from '@/lib/shared/types'

import { useState } from 'react'
import { useDisclosure } from '@heroui/use-disclosure'

export function useHistoryDrawer() {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const openView = (order: Order) => {
    setSelectedOrder(order)
    onOpen()
  }

  const handleOpenChange = () => {
    const wasOpen = isOpen
    if (wasOpen) {
      onClose()
      setTimeout(() => {
        setSelectedOrder(null)
      }, 300)
    } else {
      onOpen()
    }
  }

  return {
    selectedOrder,
    isOpen,
    onOpenChange: handleOpenChange,
    openView,
  }
}
