import apiClient from '@/lib/client/api-client'
import type { 
  Role, 
  Permission,
  CreateRoleRequest, 
  UpdateRoleRequest,
  CreatePermissionRequest,
  UpdatePermissionRequest 
} from '@/lib/shared/types'

export const roleService = {
  // Get all roles
  getAll: async (): Promise<Role[]> => {
    const response = await apiClient.get('/roles')
    // After API client interceptor, response.data contains { roles, pagination }
    return response.data.roles
  },

  // Get role by ID
  getById: async (id: string): Promise<Role> => {
    const response = await apiClient.get(`/roles/${id}`)
    return response.data
  },

  // Create role
  create: async (data: CreateRoleRequest): Promise<Role> => {
    const response = await apiClient.post('/roles', data)
    return response.data
  },

  // Update role
  update: async (id: string, data: UpdateRoleRequest): Promise<Role> => {
    const response = await apiClient.patch(`/roles/${id}`, data)
    return response.data
  },

  // Delete role
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/roles/${id}`)
  },

  // Add permission to role
  addPermission: async (roleId: string, permissionId: string): Promise<void> => {
    await apiClient.post(`/roles/${roleId}/permissions`, { permissionId })
  },

  // Remove permission from role
  removePermission: async (roleId: string, permissionId: string): Promise<void> => {
    await apiClient.delete(`/roles/${roleId}/permissions/${permissionId}`)
  }
}

export const permissionService = {
  // Get all permissions
  getAll: async (): Promise<Permission[]> => {
    const response = await apiClient.get('/permissions')
    return response.data
  },

  // Get permission by ID
  getById: async (id: string): Promise<Permission> => {
    const response = await apiClient.get(`/permissions/${id}`)
    return response.data
  },

  // Create permission
  create: async (data: CreatePermissionRequest): Promise<Permission> => {
    const response = await apiClient.post('/permissions', data)
    return response.data
  },

  // Update permission
  update: async (id: string, data: UpdatePermissionRequest): Promise<Permission> => {
    const response = await apiClient.patch(`/permissions/${id}`, data)
    return response.data
  },

  // Delete permission
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/permissions/${id}`)
  },

  // Get permissions by resource
  getByResource: async (resource: string): Promise<Permission[]> => {
    const response = await apiClient.get(`/permissions/resource/${resource}`)
    return response.data
  }
}
