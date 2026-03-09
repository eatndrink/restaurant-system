import { z } from 'zod'

export const staffLoginFormSchema = z.object({
  outletCode: z.string().min(4, 'Outlet code is required').max(12, 'Outlet code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Outlet code must contain only letters and numbers'),
  staffCode: z.string().min(4, 'Staff code is required').max(12, 'Staff code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Staff code must contain only letters and numbers'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers')
})

export const adminLoginFormSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(12, 'Password must be at least 12 characters')
})

export const passwordResetFormSchema = z.object({
  currentPassword: z.string().min(12, 'Current password is required'),
  newPassword: z.string().min(12, 'New password must be at least 12 characters'),
  confirmPassword: z.string().min(12, 'Please confirm the new password')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword']
})

export type StaffLoginFormData = z.infer<typeof staffLoginFormSchema>
export type AdminLoginFormData = z.infer<typeof adminLoginFormSchema>
export type PasswordResetFormData = z.infer<typeof passwordResetFormSchema>
