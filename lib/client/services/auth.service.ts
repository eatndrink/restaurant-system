import {
  AdminLoginCredentials,
  ChangePinRequest,
  ChangePinResponse,
  ChangePasswordRequest,
  LoginResponse,
  StaffLoginCredentials
} from '@/lib/shared'
import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const authService = {
  staffLogin: async (credentials: StaffLoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.STAFF_LOGIN, credentials)
    return response.data
  },

  adminLogin: async (credentials: AdminLoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.ADMIN_LOGIN, credentials)
    return response.data
  },

  changePassword: async (data: ChangePasswordRequest): Promise<LoginResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.CHANGE_PASSWORD, data)
    return response.data
  },

  changePin: async (data: ChangePinRequest): Promise<ChangePinResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.CHANGE_PIN, data)
    return response.data
  },

  assumeTenant: async (tenantId: string): Promise<LoginResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.ASSUME_TENANT, { tenantId })
    return response.data
  },

  revertTenant: async (): Promise<LoginResponse> => {
    const response = await apiClient.post(API_ROUTES.AUTH.REVERT_TENANT)
    return response.data
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me')
    return response.data
  },

  logout: async () => {
    await apiClient.post('/auth/logout')
  },

  refreshToken: async () => {
    const response = await apiClient.post('/auth/refresh')
    return response.data
  }
}
