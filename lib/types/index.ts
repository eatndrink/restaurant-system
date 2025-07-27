// Re-export all types for easy imports
export * from './tenant'
export * from './user'
export * from './auth'
export * from './session'

// Common API response types
export interface ApiResponse<T = any> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T = any> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface ApiError {
  message: string
  code?: string
  field?: string
  details?: Record<string, any>
}
