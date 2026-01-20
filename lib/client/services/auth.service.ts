import { LoginCredentials, LoginResponse } from '@/lib/shared'
import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const authService = {
  // PIN-based login - now uses httpOnly cookies
  loginWithPin: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    console.log('🔐 [CLIENT] Sending login request:', {
      userId: credentials.userId,
      tenantId: credentials.tenantId,
      hasPin: !!credentials.pin
    })

    const response = await apiClient.post(API_ROUTES.AUTH.PIN_LOGIN, credentials)

    console.log('📥 [CLIENT] Received response from apiClient:', {
      status: response.status,
      hasData: !!response.data,
      dataType: typeof response.data,
      dataKeys: response.data ? Object.keys(response.data) : [],
      data: response.data
    })

    // HttpOnly cookies are automatically set by the server
    // No need to manually store tokens
    return response.data
  },

  // Get current user from httpOnly cookie
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me')
    return response.data
  },

  // Logout - will clear httpOnly cookies on server
  logout: async () => {
    await apiClient.post('/auth/logout')
  },

  // Refresh token - automatic via httpOnly cookies
  refreshToken: async () => {
    const response = await apiClient.post('/auth/refresh')
    return response.data
  }
}
