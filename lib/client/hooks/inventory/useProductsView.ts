import type { Product } from '@/lib/shared/types'
import type { ProductAvailability } from '@/lib/shared/constants/inventory.constants'

import { useState, useMemo } from 'react'

interface UseProductsViewOptions {
  products: Product[] | undefined
  searchQuery: string
}

export function useProductsView({ products, searchQuery }: UseProductsViewOptions) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [selectedAvailability, setSelectedAvailability] = useState<ProductAvailability>('ALL')

  const filteredProducts = useMemo(() => {
    if (!products) return []

    return products.filter(product => {
      if (selectedCategory !== 'ALL' && product.categoryId !== selectedCategory) {
        return false
      }

      if (selectedAvailability === 'AVAILABLE' && !product.isAvailable) {
        return false
      }
      if (selectedAvailability === 'UNAVAILABLE' && product.isAvailable) {
        return false
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchName = product.name.toLowerCase().includes(query)
        const matchCategory = product.categoryName.toLowerCase().includes(query)
        const matchVariantSku = product.variants.some(v => v.sku?.toLowerCase().includes(query))
        return matchName || matchCategory || matchVariantSku
      }

      return true
    })
  }, [products, selectedCategory, selectedAvailability, searchQuery])

  return {
    selectedCategory,
    selectedAvailability,
    filteredProducts,
    setSelectedCategory,
    setSelectedAvailability,
  }
}
