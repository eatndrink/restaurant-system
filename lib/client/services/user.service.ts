import type { 
  User, 
  Employee,
  CreateUserRequest, 
  UpdateUserRequest
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const userService = {
  // Get all users (admin only)
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get(`${API_ROUTES.USERS.BASE}?limit=100`)
    return response.data.users
  },

  // Create user
  create: async (data: CreateUserRequest): Promise<User> => {
    const response = await apiClient.post(API_ROUTES.USERS.BASE, data)
    return response.data
  },

  // Update user
  update: async (id: string, data: UpdateUserRequest): Promise<User> => {
    const response = await apiClient.patch(API_ROUTES.USERS.BY_ID(id), data)
    return response.data
  },

  // Delete user
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.USERS.BY_ID(id))
  },

  // Get active employees for a tenant
  getActiveEmployees: async (tenantId?: string, includeGlobal = false, onlyGlobal = false): Promise<Employee[]> => {
    const params = new URLSearchParams()
    if (tenantId) params.append('tenantId', tenantId)
    if (includeGlobal) params.append('includeGlobal', 'true')
    if (onlyGlobal) params.append('onlyGlobal', 'true')
    
    const url = `/employees/active?${params.toString()}`
    const response = await apiClient.get(url)
    return response.data
  },

  // Assign role to user
  assignRole: async (userId: string, roleId: string): Promise<void> => {
    await apiClient.post(API_ROUTES.USERS.ASSIGN_ROLE(userId), { roleId })
  },

  // Remove role from user
  removeRole: async (userId: string, roleId: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.USERS.REMOVE_ROLE(userId, roleId))
  }
}
