import type {
  Variant,
  VariantListResponse,
  VariantQueryParams,
  CreateVariantRequest,
  UpdateVariantRequest,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const variantService = {
  getAll: async (params?: VariantQueryParams): Promise<VariantListResponse> => {
    const response = await apiClient.get(API_ROUTES.VARIANTS.BASE, { params })
    return response.data
  },

  getById: async (id: string): Promise<Variant> => {
    const response = await apiClient.get(API_ROUTES.VARIANTS.BY_ID(id))
    return response.data
  },

  create: async (data: CreateVariantRequest): Promise<Variant> => {
    const response = await apiClient.post(API_ROUTES.VARIANTS.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateVariantRequest): Promise<Variant> => {
    const response = await apiClient.patch(API_ROUTES.VARIANTS.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.VARIANTS.BY_ID(id))
  },
}
