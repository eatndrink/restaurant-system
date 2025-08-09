import apiClient from '@/lib/api-client'
import type { 
  LoginCredentials, 
  LoginResponse, 
  AuthUser,
  SessionInfo
} from '@/lib/types'

export const authService = {
  // PIN-based login
  loginWithPin: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/pin-login', credentials)
    
    // API client now unwraps the { success, data } structure automatically
    const loginData = response.data
    
    // Store token in localStorage
    if (loginData.token) {
      localStorage.setItem('authToken', loginData.token)
      localStorage.setItem('currentUser', JSON.stringify(loginData.user))
    }
    
    return loginData
  },

  // Logout
  logout: async (): Promise<void> => {
    try {
      await apiClient.post<void>('/auth/logout')
    } catch (error) {
      // Continue with cleanup even if API call fails
      console.warn('Logout API call failed:', error)
    } finally {
      // Always clear local storage
      localStorage.removeItem('authToken')
      localStorage.removeItem('currentUser')
      localStorage.removeItem('selectedTenant')
    }
  },

  // Get current session info
  getSession: async (): Promise<SessionInfo> => {
    const response = await apiClient.get<SessionInfo>('/auth/session')
    return response.data
  },

  // Refresh token
  refreshToken: async (): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/refresh')
    
    // API client now unwraps the { success, data } structure automatically
    const loginData = response.data
    
    if (loginData.token) {
      localStorage.setItem('authToken', loginData.token)
      localStorage.setItem('currentUser', JSON.stringify(loginData.user))
    }
    
    return loginData
  },

  // Verify token
  verifyToken: async (): Promise<AuthUser> => {
    const response = await apiClient.get<AuthUser>('/auth/verify')
    return response.data
  },

  // Change PIN
  changePin: async (currentPin: string, newPin: string): Promise<void> => {
    await apiClient.post<void>('/auth/change-pin', {
      currentPin,
      newPin
    })
  },

  // Get stored user from localStorage
  getStoredUser: (): AuthUser | null => {
    try {
      const stored = localStorage.getItem('currentUser')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  },

  // Get stored token from localStorage
  getStoredToken: (): string | null => {
    return localStorage.getItem('authToken')
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('authToken')
    const user = localStorage.getItem('currentUser')
    return !!(token && user)
  }
}
