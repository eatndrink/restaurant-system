import type { 
  User, 
  AuthUser, 
  Employee,
  CreateUserRequest, 
  UpdateUserRequest,
  UserProfile 
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const userService = {
  // Get all users (admin only)
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get(API_ROUTES.USERS.BASE)
    // After API client interceptor, response.data contains { users, pagination }
    return response.data.users
  },

  // Get user by ID
  getById: async (id: string): Promise<AuthUser> => {
    const response = await apiClient.get(API_ROUTES.USERS.BY_ID(id))
    // After API client interceptor, response.data contains the user object
    return response.data
  },

  // Get current user profile
  getProfile: async (): Promise<AuthUser> => {
    const response = await apiClient.get('/users/profile')
    return response.data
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

  // Update current user profile
  updateProfile: async (data: Partial<UserProfile>): Promise<AuthUser> => {
    const response = await apiClient.patch('/users/profile', data)
    return response.data
  },

  // Delete user
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.USERS.BY_ID(id))
  },

  // Get users by tenant
  getByTenant: async (tenantId: string): Promise<Employee[]> => {
    const response = await apiClient.get(`/users/tenant/${tenantId}`)
    return response.data
  },

  // Get active employees for a tenant
  getActiveEmployees: async (tenantId?: string, includeGlobal = false): Promise<Employee[]> => {
    const params = new URLSearchParams()
    if (tenantId) params.append('tenantId', tenantId)
    if (includeGlobal) params.append('includeGlobal', 'true')
    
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
  },

  // Update user avatar
  updateAvatar: async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('avatar', file)
    
    const response = await apiClient.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    return response.data.avatarUrl
  }
}
