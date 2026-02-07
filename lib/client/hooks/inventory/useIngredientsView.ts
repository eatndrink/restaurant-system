import type { IngredientCategory, StockLevel } from '@/lib/shared/constants/inventory.constants'

import { useState } from 'react'

export function useIngredientsView() {
  const [selectedCategory, setSelectedCategory] = useState<IngredientCategory>('ALL')
  const [selectedStockLevel, setSelectedStockLevel] = useState<StockLevel>('ALL')

  return {
    selectedCategory,
    selectedStockLevel,
    setSelectedCategory,
    setSelectedStockLevel,
  }
}
