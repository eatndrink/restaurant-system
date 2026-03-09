import { z } from 'zod'

export const tenantFormSchema = z.object({
  name: z.string().min(1, 'Outlet name is required').max(100, 'Name too long'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens allowed'),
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
  workflowTemplate: z.enum(['SIMPLE', 'STANDARD', 'DELIVERY_FOCUSED', 'CUSTOM']).optional(),
  orderLockStatus: z.enum(['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'])
})

export type TenantFormData = z.infer<typeof tenantFormSchema>
export type EditTenantFormData = z.infer<typeof editTenantFormSchema>
export type TenantSettingsFormData = z.infer<typeof tenantSettingsFormSchema>
