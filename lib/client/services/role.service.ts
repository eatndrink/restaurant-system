import type { 
  Role, 
  Permission,
  CreateRoleRequest, 
  UpdateRoleRequest
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const roleService = {
  // Get all roles
  getAll: async (): Promise<Role[]> => {
    const response = await apiClient.get(API_ROUTES.ROLES.BASE)
    // After API client interceptor, response.data contains { roles, pagination }
    return response.data.roles
  },

  // Create role
  create: async (data: CreateRoleRequest): Promise<Role> => {
    const response = await apiClient.post(API_ROUTES.ROLES.BASE, data)
    return response.data
  },

  // Update role
  update: async (id: string, data: UpdateRoleRequest): Promise<Role> => {
    const response = await apiClient.patch(API_ROUTES.ROLES.BY_ID(id), data)
    return response.data
  },

  // Delete role
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.ROLES.BY_ID(id))
  }
}

export const permissionService = {
  // Get all permissions
  getAll: async (): Promise<Permission[]> => {
    const response = await apiClient.get('/permissions')
    return response.data
  }
}
