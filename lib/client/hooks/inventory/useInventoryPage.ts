import type { InventoryTab } from '@/lib/shared/constants/inventory.constants'

import { useState } from 'react'


export function useInventoryPage() {
  const [activeTab, setActiveTab] = useState<InventoryTab>('products')
  const [searchQuery, setSearchQuery] = useState('')

  return {
    activeTab,
    searchQuery,
    setActiveTab,
    setSearchQuery,
  }
}
