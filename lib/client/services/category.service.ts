import type {
  Category,
  CategoryListResponse,
  CategoryQueryParams,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const categoryService = {
  getAll: async (params?: CategoryQueryParams): Promise<CategoryListResponse> => {
    const response = await apiClient.get(API_ROUTES.CATEGORIES.BASE, { params })
    return response.data
  },

  getById: async (id: string): Promise<Category> => {
    const response = await apiClient.get(API_ROUTES.CATEGORIES.BY_ID(id))
    return response.data
  },

  create: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await apiClient.post(API_ROUTES.CATEGORIES.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateCategoryRequest): Promise<Category> => {
    const response = await apiClient.patch(API_ROUTES.CATEGORIES.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.CATEGORIES.BY_ID(id))
  },
}
