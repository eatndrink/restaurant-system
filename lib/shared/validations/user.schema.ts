import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  email: z.string().email('Invalid email address'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers'),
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
  pin: commonSchemas.pin.optional(),
  tenantId: commonSchemas.id.optional(),
  roleIds: z.array(commonSchemas.id).min(1, 'At least one role is required'),
  profile: z.object({
    position: z.string().max(100, 'Position too long').optional(),
    phone: commonSchemas.phone.optional(),
    address: z.string().max(500, 'Address too long').optional(),
    hireDate: z.coerce.date().optional()
  }).optional()
})

export const updateUserSchema = createUserSchema.partial().extend({
  isActive: z.boolean().optional()
})

export const userIdParamSchema = z.object({
  id: commonSchemas.id
})

export const changeUserPinSchema = z.object({
  currentPin: commonSchemas.pin,
  newPin: commonSchemas.pin
}).refine(data => data.currentPin !== data.newPin, {
  message: "New PIN must be different from current PIN",
  path: ["newPin"]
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

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
  position: z.string().max(100, 'Position too long').optional(),
  phone: commonSchemas.phone.optional(),
  address: z.string().max(500, 'Address too long').optional(),
  hireDate: z.coerce.date().optional()
})

export const employeeQuerySchema = z.object({
  tenantId: commonSchemas.id.optional()
})

// Type exports
export type CreateUserRequest = z.infer<typeof createUserSchema>
export type UpdateUserRequest = z.infer<typeof updateUserSchema>
export type UserIdParam = z.infer<typeof userIdParamSchema>
export type ChangeUserPinRequest = z.infer<typeof changeUserPinSchema>
export type AssignRoleRequest = z.infer<typeof assignRoleSchema>
export type UserQuery = z.infer<typeof userQuerySchema>
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>
export type EmployeeQuery = z.infer<typeof employeeQuerySchema>
