import type { Product, Category } from '@/lib/shared/types/product.types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const productService = {
  /**
   * Get all products with optional category filter
   */
  getAll: async (categoryId?: string): Promise<Product[]> => {
    const params = categoryId ? `?categoryId=${categoryId}` : ''
    const response = await apiClient.get(`${API_ROUTES.PRODUCTS.BASE}${params}`)
    return response.data
  },
}

export const categoryService = {
  /**
   * Get all categories with product counts
   */
  getAll: async (): Promise<Category[]> => {
    const response = await apiClient.get(API_ROUTES.CATEGORIES.BASE)
    return response.data
  },
}
