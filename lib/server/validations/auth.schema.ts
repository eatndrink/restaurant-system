import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  outletCode: z.string().min(4, 'Outlet code must be at least 4 characters').max(12, 'Outlet code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Outlet code must contain only letters and numbers'),
  staffCode: z.string().min(4, 'Staff code must be at least 4 characters').max(12, 'Staff code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Staff code must contain only letters and numbers'),
  email: z.string().email('Please enter a valid email address'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers'),
  password: z.string().min(12, 'Password must be at least 12 characters')
}

export const staffLoginSchema = z.object({
  outletCode: commonSchemas.outletCode,
  staffCode: commonSchemas.staffCode,
  pin: commonSchemas.pin
})

export const adminLoginSchema = z.object({
  email: commonSchemas.email,
  password: commonSchemas.password
})

export const changePasswordSchema = z.object({
  currentPassword: commonSchemas.password,
  newPassword: commonSchemas.password
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword']
})

export const changePinSchema = z.object({
  currentPin: commonSchemas.pin,
  newPin: commonSchemas.pin
}).refine((data) => data.currentPin !== data.newPin, {
  message: 'New PIN must be different from current PIN',
  path: ['newPin']
})

export const assumeTenantSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required')
})

// Type exports
export type StaffLoginRequest = z.infer<typeof staffLoginSchema>
export type AdminLoginRequest = z.infer<typeof adminLoginSchema>
export type ChangePasswordRequest = z.infer<typeof changePasswordSchema>
export type ChangePinRequest = z.infer<typeof changePinSchema>
export type AssumeTenantRequest = z.infer<typeof assumeTenantSchema>
