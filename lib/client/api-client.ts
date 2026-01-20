import axios from 'axios'

import { ApiResponse } from '../server/utils/api.utils'

import { ROUTES } from '@/lib/shared/constants/routes'

/**
 * Enhanced API Client with Automatic Token Refresh
 * Features:
 * - Automatic cookie inclusion for authentication
 * - Standard API response unwrapping
 * - Automatic token refresh on 401 errors
 * - Retry failed requests after token refresh
 * - Smart logout only after refresh fails
 */

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 50000,   // 50 seconds timeout
  withCredentials: true, // 🔒 IMPORTANT: Include httpOnly cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
})

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (error?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  
  failedQueue = []
}

// Function to attempt token refresh
const refreshToken = async (): Promise<boolean> => {
  try {
    const response = await axios.post('/api/auth/refresh', {}, {
      withCredentials: true,
      baseURL: '', // Use absolute path to avoid infinite recursion
    })
    
    // If refresh succeeds, the new tokens are set as httpOnly cookies automatically
    return response.status === 200
  } catch {
    console.log('🔒 Token refresh failed')
    return false
  }
}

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
    console.log('🌐 [API-CLIENT] Raw response received:', {
      url: response.config.url,
      status: response.status,
      hasData: !!response.data,
      dataType: typeof response.data,
      rawData: response.data
    })

    // If the response has our standard structure { success, data, message }
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      const apiResponse = response.data as ApiResponse

      console.log('📋 [API-CLIENT] Parsed ApiResponse:', {
        success: apiResponse.success,
        hasData: !!apiResponse.data,
        dataType: typeof apiResponse.data,
        dataKeys: apiResponse.data && typeof apiResponse.data === 'object' ? Object.keys(apiResponse.data) : [],
        unwrappedData: apiResponse.data
      })

      if (apiResponse.success) {
        // Return just the data for successful responses
        // This automatically unwraps { success: true, data: actualData } to just actualData
        const unwrapped = { ...response, data: apiResponse.data }
        console.log('✅ [API-CLIENT] Returning unwrapped data:', {
          hasData: !!unwrapped.data,
          dataKeys: unwrapped.data && typeof unwrapped.data === 'object' ? Object.keys(unwrapped.data) : []
        })
        return unwrapped
      } else {
        // Reject with the error message for failed responses
        console.log('❌ [API-CLIENT] API returned error:', apiResponse.error)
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
    console.log('⚠️ [API-CLIENT] Non-standard response, returning as-is')
    return response
  },
  async (error) => {
    const originalRequest = error.config
    
    // Handle 401 errors with automatic token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If refresh is already in progress, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(() => {
          return apiClient(originalRequest)
        }).catch((err) => {
          return Promise.reject(err)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshSuccess = await refreshToken()
        
        if (refreshSuccess) {
          processQueue(null, 'success')
          return apiClient(originalRequest)
        } else {
          // Refresh failed, redirect to login
          processQueue(error, null)
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            console.log('🔒 Authentication failed, redirecting to login...')
            window.location.href = ROUTES.AUTH.LOGIN
          }
          return Promise.reject(error)
        }
      } catch (refreshError) {
        processQueue(refreshError, null)
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          console.log('🔒 Authentication failed, redirecting to login...')
          window.location.href = ROUTES.AUTH.LOGIN
        }
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }
    
    return Promise.reject(error)
  }
)

export default apiClient
