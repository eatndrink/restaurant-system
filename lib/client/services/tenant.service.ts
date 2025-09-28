import type { Tenant, CreateTenantRequest, UpdateTenantRequest } from '@/lib/shared/types'
import type { UpdateTenantSettingsRequest } from '@/lib/server/validations/tenant.schema'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

interface TenantQueryParams {
  page?: number
  limit?: number
  search?: string
  isActive?: boolean
}

interface TenantListResponse {
  tenants: Tenant[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export const tenantService = {
  getAll: async (params?: TenantQueryParams): Promise<TenantListResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.isActive !== undefined) searchParams.set('isActive', params.isActive.toString())

    const response = await apiClient.get(`${API_ROUTES.TENANTS.BASE}?${searchParams}`)
    return response.data
  },

  getById: async (id: string): Promise<Tenant> => {
    const response = await apiClient.get(API_ROUTES.TENANTS.BY_ID(id))
    return response.data
  },

  create: async (data: CreateTenantRequest): Promise<Tenant> => {
    const response = await apiClient.post(API_ROUTES.TENANTS.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateTenantRequest): Promise<Tenant> => {
    const response = await apiClient.patch(API_ROUTES.TENANTS.BY_ID(id), data)
    return response.data
  },

  disable: async (id: string): Promise<void> => {
    await apiClient.patch(API_ROUTES.TENANTS.BY_ID(id), { isActive: false })
  },

  updateSettings: async (tenantId: string, data: UpdateTenantSettingsRequest): Promise<any> => {
    const response = await apiClient.patch(API_ROUTES.TENANTS.SETTINGS(tenantId), data)
    return response.data
  }
}
