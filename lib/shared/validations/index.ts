import { z } from 'zod'

// Common validation schemas
export const commonSchemas = {
  // Basic types
  id: z.string().cuid('Invalid ID format'),
  email: z.string().email('Invalid email address'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers'),
  phone: z.string().regex(/^[\+]?[0-9\-\(\)\s]+$/, 'Invalid phone number format').min(10, 'Phone number too short'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  
  // Date types
  dateString: z.string().datetime('Invalid date format'),
  dateOptional: z.coerce.date().optional(),
  
  // Pagination
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }),
  
  // File uploads
  file: z.object({
    name: z.string().min(1, 'File name is required'),
    type: z.string().min(1, 'File type is required'),
    size: z.number().max(5 * 1024 * 1024, 'File size must be less than 5MB')
  })
}

// Validation utility functions
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return { success: true, data: result.data }
  }
  
  return { success: false, errors: result.error }
}

export function createApiResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    message
  }
}

export function createApiError(message: string, details?: any) {
  return {
    success: false,
    message,
    details
  }
}

// Re-export all validation schemas
export * from './auth.schema'
export * from './user.schema'
export * from './tenant.schema'
export * from './role.schema'