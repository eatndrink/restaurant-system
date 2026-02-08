import type { Variant } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

interface UseVariantsViewOptions {
  variants: Variant[] | undefined
  searchQuery: string
}

export function useVariantsView({ variants, searchQuery }: UseVariantsViewOptions) {
  const [selectedActive, setSelectedActive] = useState<ActiveFilter>('ALL')

  const filteredVariants = useMemo(() => {
    if (!variants) return []

    return variants.filter(variant => {
      if (selectedActive === 'ACTIVE' && !variant.isActive) return false
      if (selectedActive === 'INACTIVE' && variant.isActive) return false

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return variant.name.toLowerCase().includes(query)
      }

      return true
    })
  }, [variants, selectedActive, searchQuery])

  return {
    selectedActive,
    filteredVariants,
    setSelectedActive,
  }
}
