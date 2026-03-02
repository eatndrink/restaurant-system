import { NextRequest } from 'next/server'
import { ZodSchema } from 'zod'

import { isAppError } from '../errors/app-error'

import { mapPrismaError, isPrismaError } from './prisma-error.utils'

import { logger } from '@/lib/shared/utils/logger'


export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  code?: string
  errors?: Record<string, string[]>
}

export interface ValidationResult<T> {
  success: boolean
  data?: T
  errors?: Record<string, string[]>
}

// Generic validation function
export function validateRequest<T>(
  schema: ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  try {
    const result = schema.parse(data)
    return { success: true, data: result }
  } catch (error: any) {
    const errors: Record<string, string[]> = {}
    
    if (error.issues) {
      error.issues.forEach((issue: any) => {
        const path = issue.path.join('.')
        if (!errors[path]) {
          errors[path] = []
        }
        errors[path].push(issue.message)
      })
    }
    
    return { success: false, errors }
  }
}

// Parse query parameters from URL
export function parseQueryParams(request: NextRequest): Record<string, string> {
  const { searchParams } = new URL(request.url)
  const params: Record<string, string> = {}
  
  searchParams.forEach((value, key) => {
    params[key] = value
  })
  
  return params
}

// Parse path parameters
export function parsePathParams(request: NextRequest, paramNames: string[]): Record<string, string> {
  const url = new URL(request.url)
  const pathSegments = url.pathname.split('/').filter(Boolean)
  const params: Record<string, string> = {}
  
  // This is a simplified version - in a real app you'd use Next.js dynamic routes
  paramNames.forEach((name, index) => {
    if (pathSegments[index + 2]) { // Assuming /api/resource/[id] structure
      params[name] = pathSegments[index + 2]
    }
  })
  
  return params
}

// Create success response
export function createApiResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    message
  }
}

// Create error response
export function createApiError(message: string | unknown, errors?: Record<string, string[]>): ApiResponse {
  if (isAppError(message)) {
    return {
      success: false,
      error: message.message,
      code: message.code,
      errors
    }
  }

  if (typeof message !== 'string' && isPrismaError(message)) {
    const prismaError = mapPrismaError(message)
    return {
      success: false,
      error: prismaError.message,
      errors: prismaError.field ? { [prismaError.field]: [prismaError.message] } : errors
    }
  }

  return {
    success: false,
    error: typeof message === 'string' ? message : 'An unexpected error occurred',
    errors
  }
}

// Handle async errors in API routes
export function withErrorHandler<T extends any[], R>(
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await handler(...args)
    } catch (error: any) {
      logger.error('API Error:', error)
      throw error
    }
  }
}

// Get appropriate HTTP status code for errors
export function getErrorStatusCode(error: unknown): number {
  if (isAppError(error)) {
    return error.statusCode
  }

  if (isPrismaError(error)) {
    const { statusCode } = mapPrismaError(error)
    return statusCode
  }
  return 500
}
