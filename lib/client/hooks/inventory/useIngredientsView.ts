import type { Ingredient } from '@/lib/shared/types'
import type { StockLevel } from '@/lib/shared/constants/inventory.constants'

import { useState, useMemo } from 'react'

import { getStockLevel } from '@/lib/shared/constants/inventory.constants'

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

interface UseIngredientsViewOptions {
  ingredients: Ingredient[] | undefined
  searchQuery: string
}

export function useIngredientsView({ ingredients, searchQuery }: UseIngredientsViewOptions) {
  const [selectedStockLevel, setSelectedStockLevel] = useState<StockLevel>('ALL')
  const [selectedActive, setSelectedActive] = useState<ActiveFilter>('ALL')

  const filteredIngredients = useMemo(() => {
    if (!ingredients) return []

    return ingredients.filter(ingredient => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchName = ingredient.name.toLowerCase().includes(query)
        const matchSupplier = ingredient.supplier?.toLowerCase().includes(query)
        if (!matchName && !matchSupplier) return false
      }

      if (selectedStockLevel !== 'ALL') {
        const level = getStockLevel(ingredient.currentStock, ingredient.lowStockThreshold)
        if (level !== selectedStockLevel) return false
      }

      if (selectedActive === 'ACTIVE' && !ingredient.isActive) return false
      if (selectedActive === 'INACTIVE' && ingredient.isActive) return false

      return true
    })
  }, [ingredients, searchQuery, selectedStockLevel, selectedActive])

  return {
    selectedStockLevel,
    selectedActive,
    filteredIngredients,
    setSelectedStockLevel,
    setSelectedActive,
  }
}
