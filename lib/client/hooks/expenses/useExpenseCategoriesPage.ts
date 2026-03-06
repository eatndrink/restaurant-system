import type { ExpenseCategory } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

export function useExpenseCategoriesPage({ categories }: { categories: ExpenseCategory[] | undefined }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showInactive, setShowInactive] = useState(false)

  const filteredCategories = useMemo(() => {
    if (!categories) return []

    return categories.filter(cat => {
      if (!showInactive && !cat.isActive) return false
      if (searchQuery) {
        return cat.name.toLowerCase().includes(searchQuery.toLowerCase())
      }
      return true
    })
  }, [categories, searchQuery, showInactive])

  return {
    searchQuery,
    setSearchQuery,
    showInactive,
    setShowInactive,
    filteredCategories,
  }
}
