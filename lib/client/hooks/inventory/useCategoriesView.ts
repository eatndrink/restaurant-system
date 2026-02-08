import type { Category } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

interface UseCategoriesViewOptions {
  categories: Category[] | undefined
  searchQuery: string
}

export function useCategoriesView({ categories, searchQuery }: UseCategoriesViewOptions) {
  const [selectedActive, setSelectedActive] = useState<ActiveFilter>('ALL')

  const filteredCategories = useMemo(() => {
    if (!categories) return []

    return categories.filter(category => {
      if (selectedActive === 'ACTIVE' && !category.isActive) return false
      if (selectedActive === 'INACTIVE' && category.isActive) return false

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return category.name.toLowerCase().includes(query)
      }

      return true
    })
  }, [categories, selectedActive, searchQuery])

  return {
    selectedActive,
    filteredCategories,
    setSelectedActive,
  }
}
