// Standard API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string[]>
}

export interface ApiError {
  success: false
  message: string
  errors?: Record<string, string[]>
}

// Pagination types
export interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Common API result types
export type ApiResult<T> = Promise<T>
export type ApiListResult<T> = Promise<T[]>
export type ApiPaginatedResult<T> = Promise<PaginatedResponse<T>>
