import { useQuery } from '@tanstack/react-query'

import { productService, categoryService } from '@/lib/client/services/product.service'

export const PRODUCT_QUERY_KEYS = {
  all: ['products'] as const,
  lists: () => [...PRODUCT_QUERY_KEYS.all, 'list'] as const,
  list: (categoryId?: string) => [...PRODUCT_QUERY_KEYS.lists(), categoryId] as const,
}

export const CATEGORY_QUERY_KEYS = {
  all: ['categories'] as const,
  list: () => [...CATEGORY_QUERY_KEYS.all, 'list'] as const,
}

export function useProducts(categoryId?: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.list(categoryId),
    queryFn: () => productService.getAll(categoryId),
    staleTime: 60000,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: CATEGORY_QUERY_KEYS.list(),
    queryFn: () => categoryService.getAll(),
    staleTime: 300000,
  })
}
