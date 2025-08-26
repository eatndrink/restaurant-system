import axios from 'axios'

import { ApiResponse } from '../server/utils/api.utils'

import { ROUTES } from '@/lib/shared/constants/routes'

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for adding auth tokens if needed
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token from localStorage if available
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle the standard API response structure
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
    // Handle network errors and other axios errors
    if (error.response?.status === 401) {
      // Clear auth state on unauthorized
      localStorage.removeItem('authToken')
      localStorage.removeItem('currentUser')
      window.location.href = ROUTES.AUTH.LOGIN
    }
    
    return Promise.reject(error)
  }
)

export default apiClient
