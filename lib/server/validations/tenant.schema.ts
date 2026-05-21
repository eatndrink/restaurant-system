import { z } from 'zod'
import { OrderStatus, WorkflowTemplate } from '@prisma/client'

const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  })
}

export const createTenantSchema = z.object({
  name: z.string().min(1, 'Outlet name is required').max(100, 'Outlet name too long'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens allowed'),
  loginCode: z.string().min(4, 'Login code must be at least 4 characters').max(12, 'Login code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Login code must contain only letters and numbers'),
  address: z.string().optional(),
  phone: z.string().optional(),
  currency: z.string().default('PKR'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(1, 'Tax rate cannot exceed 100%').default(0.0)
})

export const updateTenantSchema = createTenantSchema.partial().extend({
  isActive: z.boolean().optional()
})

export const tenantQuerySchema = z.object({
  search: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  ...commonSchemas.pagination.shape
})

export const tenantIdParamSchema = z.object({
  id: commonSchemas.id
})

export const updateTenantSettingsSchema = z.object({
  currency: z.string().min(1, 'Currency is required'),
  timezone: z.string().min(1, 'Timezone is required').optional(),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(1, 'Tax rate cannot exceed 100%'),
  serviceCharge: z.number().min(0, 'Service charge cannot be negative').max(1, 'Service charge cannot exceed 100%').optional(),
  receiptHeader: z.string().max(255, 'Receipt header too long').optional(),
  receiptFooter: z.string().max(255, 'Receipt footer too long').optional(),
  receiptLogoUploadId: z.string().uuid().optional(),
  removeReceiptLogo: z.boolean().optional(),
  workflowTemplate: z.nativeEnum(WorkflowTemplate).optional(),
  orderLockStatus: z.nativeEnum(OrderStatus),
  enableRealtimeOrders: z.boolean().optional(),
  enablePWAPrompt: z.boolean().optional(),
  enableTableManagement: z.boolean().optional(),
  enableExpenseTracking: z.boolean().optional(),
  enableSelfServiceDisplay: z.boolean().optional(),
  displayPin: z.string().min(4, 'Display PIN must be at least 4 digits').max(6, 'Display PIN must be at most 6 digits').regex(/^\d+$/, 'Display PIN must contain only digits').optional().nullable(),
  defaultPrepTime: z.number().int().min(1).max(120).optional(),
  queueIncrement: z.number().int().min(0).max(30).optional(),
  maxQueueAdd: z.number().int().min(0).max(120).optional(),
  maxWaitTime: z.number().int().min(1).max(180).optional(),
})

export const basicTenantQuerySchema = z.object({})

export type CreateTenantRequest = z.infer<typeof createTenantSchema>
export type UpdateTenantRequest = z.infer<typeof updateTenantSchema>
export type TenantQuery = z.infer<typeof tenantQuerySchema>
export type TenantIdParam = z.infer<typeof tenantIdParamSchema>
export type UpdateTenantSettingsRequest = z.infer<typeof updateTenantSettingsSchema>
export type BasicTenantQuery = z.infer<typeof basicTenantQuerySchema>
