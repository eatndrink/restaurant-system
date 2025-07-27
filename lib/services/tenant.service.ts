import apiClient from '@/lib/api-client'
import type { 
  Tenant, 
  CreateTenantRequest, 
  UpdateTenantRequest,
  TenantSettings,
  Employee 
} from '@/lib/types'

export const tenantService = {
  // Get all tenants
  getAll: async (): Promise<Tenant[]> => {
    const response = await apiClient.get('/tenants')
    return response.data
  },

  // Get tenant by ID
  getById: async (id: string): Promise<Tenant> => {
    const response = await apiClient.get(`/tenants/${id}`)
    return response.data
  },

  // Get tenant by slug
  getBySlug: async (slug: string): Promise<Tenant> => {
    const response = await apiClient.get(`/tenants/slug/${slug}`)
    return response.data
  },

  // Create tenant
  create: async (data: CreateTenantRequest): Promise<Tenant> => {
    const response = await apiClient.post('/tenants', data)
    return response.data
  },

  // Update tenant
  update: async (id: string, data: UpdateTenantRequest): Promise<Tenant> => {
    const response = await apiClient.patch(`/tenants/${id}`, data)
    return response.data
  },

  // Delete tenant
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tenants/${id}`)
  },

  // Get tenant employees
  getEmployees: async (tenantId: string): Promise<Employee[]> => {
    const response = await apiClient.get(`/tenants/${tenantId}/employees`)
    return response.data
  },

  // Get tenant settings
  getSettings: async (tenantId: string): Promise<TenantSettings> => {
    const response = await apiClient.get(`/tenants/${tenantId}/settings`)
    return response.data
  },

  // Update tenant settings
  updateSettings: async (tenantId: string, settings: Partial<TenantSettings>): Promise<TenantSettings> => {
    const response = await apiClient.patch(`/tenants/${tenantId}/settings`, settings)
    return response.data
  }
}
