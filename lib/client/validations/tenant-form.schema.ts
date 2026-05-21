import { z } from 'zod'

export const tenantFormSchema = z.object({
  name: z.string().min(1, 'Outlet name is required').max(100, 'Name too long'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens allowed'),
  loginCode: z.string().min(4, 'Login code is required').max(12, 'Login code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Login code must contain only letters and numbers'),
  address: z.string().optional(),
  phone: z.string().optional(),
  currency: z.string().min(1, 'Currency is required'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(1, 'Tax rate cannot exceed 100%')
})

export const editTenantFormSchema = tenantFormSchema.extend({
  isActive: z.boolean()
})

export const tenantSettingsFormSchema = z.object({
  currency: z.string().min(1, 'Currency is required'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(1, 'Tax rate cannot exceed 100%'),
  serviceCharge: z.number().min(0, 'Service charge cannot be negative').max(1, 'Service charge cannot exceed 100%').optional(),
  receiptHeader: z.string().max(255, 'Receipt header too long').optional(),
  receiptFooter: z.string().max(255, 'Receipt footer too long').optional(),
  workflowTemplate: z.enum(['SIMPLE', 'STANDARD', 'DELIVERY_FOCUSED', 'CUSTOM', 'SELF_SERVICE']).optional(),
  orderLockStatus: z.enum(['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED']),
  enableRealtimeOrders: z.boolean().optional(),
  enablePWAPrompt: z.boolean().optional(),
  enableTableManagement: z.boolean().optional(),
  enableExpenseTracking: z.boolean().optional(),
  enableSelfServiceDisplay: z.boolean().optional(),
  displayPin: z.string().min(4, 'PIN must be at least 4 digits').max(6, 'PIN must be at most 6 digits').regex(/^\d+$/, 'PIN must contain only digits').optional().nullable(),
  defaultPrepTime: z.number().int().min(1).max(120).optional(),
  queueIncrement: z.number().int().min(0).max(30).optional(),
  maxQueueAdd: z.number().int().min(0).max(120).optional(),
  maxWaitTime: z.number().int().min(1).max(180).optional(),
})

export type TenantFormData = z.infer<typeof tenantFormSchema>
export type EditTenantFormData = z.infer<typeof editTenantFormSchema>
export type TenantSettingsFormData = z.infer<typeof tenantSettingsFormSchema>
