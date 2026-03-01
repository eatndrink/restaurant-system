import type {
  Product,
  ProductListResponse,
  ProductQueryParams,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const productService = {
  getAll: async (params?: ProductQueryParams): Promise<ProductListResponse> => {
    const response = await apiClient.get(API_ROUTES.PRODUCTS.BASE, { params })
    return response.data
  },

  getById: async (id: string): Promise<Product> => {
    const response = await apiClient.get(API_ROUTES.PRODUCTS.BY_ID(id))
    return response.data
  },

  create: async (data: CreateProductRequest): Promise<Product> => {
    const response = await apiClient.post(API_ROUTES.PRODUCTS.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateProductRequest): Promise<Product> => {
    const response = await apiClient.patch(API_ROUTES.PRODUCTS.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.PRODUCTS.BY_ID(id))
  },
}
