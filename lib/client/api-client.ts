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

function getStoredAuthState() {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem('auth-store')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.state ?? null
  } catch {
    return null
  }
}

function getUnauthRedirectPath() {
  if (typeof window !== 'undefined') {
    const { pathname } = window.location

    if (
      pathname.startsWith('/admin') ||
      pathname === ROUTES.AUTH.ADMIN_LOGIN ||
      pathname === ROUTES.AUTH.ADMIN_RESET_PASSWORD
    ) {
      return ROUTES.AUTH.ADMIN_LOGIN
    }
  }

  const authState = getStoredAuthState()
  const roles = authState?.user?.roles ?? []
  const isSuperAdmin = roles.some((role: { name?: string }) => role?.name === 'Super Admin')

  return isSuperAdmin ? ROUTES.AUTH.ADMIN_LOGIN : ROUTES.AUTH.LOGIN
}

function redirectToAuth() {
  if (typeof window === 'undefined') return

  const target = getUnauthRedirectPath()
  if (window.location.pathname !== target) {
    window.location.href = target
  }
}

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
    // If the response has our standard structure { success, data, message }
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      const apiResponse = response.data as ApiResponse

      if (apiResponse.success) {
        const unwrapped = { ...response, data: apiResponse.data }
        return unwrapped
      } else {
        return Promise.reject({
          response: {
            status: response.status,
            data: {
              error: apiResponse.error,
              code: apiResponse.code,
              message: apiResponse.message || apiResponse.error || 'Request failed',
              errors: apiResponse.errors
            }
          }
        })
      }
    }

    // Return response as-is for non-standard responses
    return response
  },
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 403 && error.response?.data?.code === 'PASSWORD_CHANGE_REQUIRED') {
      if (typeof window !== 'undefined' && window.location.pathname !== ROUTES.AUTH.ADMIN_RESET_PASSWORD) {
        window.location.href = ROUTES.AUTH.ADMIN_RESET_PASSWORD
      }
      return Promise.reject(error)
    }
    
    const isDisplayRoute = originalRequest?.url?.startsWith('/display')
    if (error.response?.status === 401 && !originalRequest._retry && !isDisplayRoute) {
      if (isRefreshing) {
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
          processQueue(error, null)
          redirectToAuth()
          return Promise.reject(error)
        }
      } catch (refreshError) {
        processQueue(refreshError, null)
        redirectToAuth()
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }
    
    return Promise.reject(error)
  }
)

export default apiClient
