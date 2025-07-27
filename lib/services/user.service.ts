import apiClient from '@/lib/api-client'
import type { 
  User, 
  AuthUser, 
  Employee,
  CreateUserRequest, 
  UpdateUserRequest,
  UserProfile 
} from '@/lib/types'

export const userService = {
  // Get all users (admin only)
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get('/users')
    return response.data
  },

  // Get user by ID
  getById: async (id: string): Promise<AuthUser> => {
    const response = await apiClient.get(`/users/${id}`)
    return response.data
  },

  // Get current user profile
  getProfile: async (): Promise<AuthUser> => {
    const response = await apiClient.get('/users/profile')
    return response.data
  },

  // Create user
  create: async (data: CreateUserRequest): Promise<User> => {
    const response = await apiClient.post('/users', data)
    return response.data
  },

  // Update user
  update: async (id: string, data: UpdateUserRequest): Promise<User> => {
    const response = await apiClient.patch(`/users/${id}`, data)
    return response.data
  },

  // Update current user profile
  updateProfile: async (data: Partial<UserProfile>): Promise<AuthUser> => {
    const response = await apiClient.patch('/users/profile', data)
    return response.data
  },

  // Delete user
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`)
  },

  // Get users by tenant
  getByTenant: async (tenantId: string): Promise<Employee[]> => {
    const response = await apiClient.get(`/users/tenant/${tenantId}`)
    return response.data
  },

  // Get active employees for a tenant
  getActiveEmployees: async (tenantId?: string): Promise<Employee[]> => {
    const url = tenantId 
      ? `/employees/active?tenantId=${tenantId}`
      : '/employees/active'
    
    const response = await apiClient.get(url)
    return response.data
  },

  // Assign role to user
  assignRole: async (userId: string, roleId: string): Promise<void> => {
    await apiClient.post(`/users/${userId}/roles`, { roleId })
  },

  // Remove role from user
  removeRole: async (userId: string, roleId: string): Promise<void> => {
    await apiClient.delete(`/users/${userId}/roles/${roleId}`)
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
