import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  })
}

// Role schemas
export const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name too long'),
  description: z.string().max(255, 'Description too long').optional(),
  isSystem: z.boolean().default(false),
  permissionIds: z.array(commonSchemas.id).min(1, 'At least one permission is required').optional()
})

export const updateRoleSchema = createRoleSchema.partial()

export const roleIdParamSchema = z.object({
  id: commonSchemas.id
})

export const assignPermissionSchema = z.object({
  permissionId: commonSchemas.id
})

export const roleQuerySchema = z.object({
  search: z.string().optional(),
  isSystem: z.coerce.boolean().optional(),
  ...commonSchemas.pagination.shape
})

// Permission schemas
export const createPermissionSchema = z.object({
  resource: z.string().min(1, 'Resource is required').max(50, 'Resource name too long'),
  action: z.string().min(1, 'Action is required').max(50, 'Action name too long'),
  description: z.string().max(255, 'Description too long').optional()
})

export const updatePermissionSchema = createPermissionSchema.partial()

export const permissionIdParamSchema = z.object({
  id: commonSchemas.id
})

export const permissionQuerySchema = z.object({
  search: z.string().optional(),
  resource: z.string().optional(),
  action: z.string().optional(),
  ...commonSchemas.pagination.shape
})

// Type exports
export type CreateRoleRequest = z.infer<typeof createRoleSchema>
export type UpdateRoleRequest = z.infer<typeof updateRoleSchema>
export type RoleIdParam = z.infer<typeof roleIdParamSchema>
export type AssignPermissionRequest = z.infer<typeof assignPermissionSchema>
export type RoleQuery = z.infer<typeof roleQuerySchema>
export type CreatePermissionRequest = z.infer<typeof createPermissionSchema>
export type UpdatePermissionRequest = z.infer<typeof updatePermissionSchema>
export type PermissionIdParam = z.infer<typeof permissionIdParamSchema>
export type PermissionQuery = z.infer<typeof permissionQuerySchema>
