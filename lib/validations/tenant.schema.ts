import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[\+]?[0-9\-\(\)\s]+$/, 'Invalid phone number format').min(10, 'Phone number too short'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  })
}

// Base schemas
export const createTenantSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  slug: commonSchemas.slug,
  address: z.string().min(1, 'Address is required').max(500, 'Address too long'),
  phone: commonSchemas.phone,
  email: commonSchemas.email.optional(),
  logo: z.string().url('Invalid logo URL').optional()
})

export const updateTenantSchema = createTenantSchema.partial().extend({
  isActive: z.boolean().optional()
})

export const tenantIdParamSchema = z.object({
  id: commonSchemas.id
})

export const tenantSlugParamSchema = z.object({
  slug: commonSchemas.slug
})

export const tenantSettingsSchema = z.object({
  currency: z.string().length(3, 'Currency must be 3 characters').default('PKR'),
  timezone: z.string().min(1, 'Timezone is required').default('Asia/Karachi'),
  taxRate: z.number().min(0).max(100, 'Tax rate must be between 0-100').default(0),
  serviceCharge: z.number().min(0).max(100, 'Service charge must be between 0-100').default(0),
  autoCloseOrder: z.boolean().default(false),
  allowDiscount: z.boolean().default(true),
  maxDiscountPercent: z.number().min(0).max(100, 'Max discount must be between 0-100').default(20)
})

export const tenantQuerySchema = z.object({
  search: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  ...commonSchemas.pagination.shape
})

// Type exports
export type CreateTenantRequest = z.infer<typeof createTenantSchema>
export type UpdateTenantRequest = z.infer<typeof updateTenantSchema>
export type TenantIdParam = z.infer<typeof tenantIdParamSchema>
export type TenantSlugParam = z.infer<typeof tenantSlugParamSchema>
export type TenantSettingsRequest = z.infer<typeof tenantSettingsSchema>
export type TenantQuery = z.infer<typeof tenantQuerySchema>
