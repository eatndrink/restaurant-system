// Re-export all types for easy imports
export * from './tenant'
export * from './user'
export * from './auth'
export * from './session'
export * from './api'

// Legacy types for backward compatibility
export interface ApiResponse<T = any> {
  data: T
  message?: string
  success: boolean
}

export interface ApiError {
  message: string
  code?: string
  field?: string
  details?: Record<string, any>
}
