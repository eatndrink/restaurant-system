import axios from 'axios'

import { ApiResponse } from '../server/utils/api.utils'

import { ROUTES } from '@/lib/shared/constants/routes'

/**
 * Essential API Client with HttpOnly Cookie Authentication
 * Features:
 * - Automatic cookie inclusion for authentication
 * - Standard API response unwrapping
 * - Simple 401 handling with login redirect
 * - No automatic token refresh to prevent infinite loops
 */

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true, // 🔒 IMPORTANT: Include httpOnly cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - cookies are automatically included
apiClient.interceptors.request.use(
  (config) => {
    // HttpOnly cookies are automatically included with withCredentials: true
    // No manual token handling needed
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle standard API response structure and auth errors
apiClient.interceptors.response.use(
  (response) => {
    // If the response has our standard structure { success, data, message }
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      const apiResponse = response.data as ApiResponse
      
      if (apiResponse.success) {
        // Return just the data for successful responses
        // This automatically unwraps { success: true, data: actualData } to just actualData
        return { ...response, data: apiResponse.data }
      } else {
        // Reject with the error message for failed responses
        return Promise.reject({
          response: {
            data: {
              message: apiResponse.message || 'Request failed',
              errors: apiResponse.errors
            }
          }
        })
      }
    }
    
    // Return response as-is for non-standard responses
    return response
  },
  (error) => {
    // Handle 401 errors by redirecting to login (only if not already on login page)
    if (error.response?.status === 401) {
      // Only redirect if we're not already on the login page and we're in browser
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        console.log('🔒 Authentication required, redirecting to login...')
        window.location.href = ROUTES.AUTH.LOGIN
      }
    }
    
    return Promise.reject(error)
  }
)

export default apiClient
