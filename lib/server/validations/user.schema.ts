import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  email: z.string().email('Invalid email address'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers'),
  staffCode: z.string().min(4, 'Staff code must be at least 4 characters').max(12, 'Staff code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Staff code must contain only letters and numbers'),
  phone: z.string().regex(/^[\+]?[0-9\-\(\)\s]+$/, 'Invalid phone number format').min(10, 'Phone number too short'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  })
}

// Base user schemas
export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: commonSchemas.email,
  staffCode: commonSchemas.staffCode.optional(),
  hotkey: z.string().max(1).regex(/^[a-zA-Z0-9]$/).optional().nullable(),
  pin: commonSchemas.pin.optional(),
  tenantId: commonSchemas.id.optional(),
  avatarUploadId: commonSchemas.id.optional(),
  removeAvatar: z.boolean().optional(),
  roleIds: z.array(commonSchemas.id).min(1, 'At least one role is required'),
  profile: z.object({
    position: z.string().max(100, 'Position too long').optional(),
    phone: commonSchemas.phone.optional(),
    address: z.string().max(500, 'Address too long').optional(),
    hireDate: z.coerce.date().optional()
  }).optional()
}).refine((data) => {
  if (!data.tenantId) return true
  return !!data.pin && !!data.staffCode
}, {
  message: 'Tenant users require both a staff code and PIN',
  path: ['staffCode']
})

export const updateUserSchema = createUserSchema.partial().extend({
  isActive: z.boolean().optional()
})

export const userIdParamSchema = z.object({
  id: commonSchemas.id
})

export const assignRoleSchema = z.object({
  roleId: commonSchemas.id
})

export const userQuerySchema = z.object({
  search: z.string().optional(),
  tenantId: commonSchemas.id.optional(),
  roleId: commonSchemas.id.optional(),
  isActive: z.coerce.boolean().optional(),
  includeGlobal: z.coerce.boolean().optional(), // For super admin to see global users
  ...commonSchemas.pagination.shape
})

// Type exports
export type CreateUserRequest = z.infer<typeof createUserSchema>
export type UpdateUserRequest = z.infer<typeof updateUserSchema>
export type UserIdParam = z.infer<typeof userIdParamSchema>
export type AssignRoleRequest = z.infer<typeof assignRoleSchema>
export type UserQuery = z.infer<typeof userQuerySchema>
