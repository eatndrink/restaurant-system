import { LoginCredentials, LoginResponse } from '@/lib/shared'
import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'


export const authService = {
  // PIN-based login
  loginWithPin: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(API_ROUTES.AUTH.PIN_LOGIN, credentials)
    
    // API client now unwraps the { success, data } structure automatically
    const loginData = response.data
    
    // Store token in localStorage
    if (loginData.token) {
      localStorage.setItem('authToken', loginData.token)
      localStorage.setItem('currentUser', JSON.stringify(loginData.user))
    }
    
    return loginData
  }
}
