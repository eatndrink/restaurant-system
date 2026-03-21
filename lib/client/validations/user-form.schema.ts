import { z } from 'zod'

// Add user form validation schema
export const addUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  staffCode: z.string().min(4, 'Staff code is required').max(12, 'Staff code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Staff code must contain only letters and numbers'),
  hotkey: z.string().max(1).regex(/^[a-zA-Z0-9]$/, 'Must be a single letter or digit').or(z.literal('')).optional(),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d{6}$/, 'PIN must contain only digits'),
  roleId: z.string().min(1, 'Role is required'),
  tenantId: z.string().min(1, 'Outlet is required'),
})

// Edit user form validation schema
export const editUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  staffCode: z.string().min(4, 'Staff code is required').max(12, 'Staff code must be at most 12 characters').regex(/^[A-Za-z0-9]+$/, 'Staff code must contain only letters and numbers'),
  hotkey: z.string().max(1).regex(/^[a-zA-Z0-9]$/, 'Must be a single letter or digit').or(z.literal('')).optional(),
  pin: z.string().optional().refine((pin) => {
    if (!pin || pin === '') return true
    return pin.length === 6 && /^\d{6}$/.test(pin)
  }, 'PIN must be exactly 6 digits if provided'),
  roleId: z.string().min(1, 'Role is required'),
  tenantId: z.string().min(1, 'Outlet is required'),
  isActive: z.boolean(),
})

// Form data types
export type AddUserFormData = z.infer<typeof addUserFormSchema>
export type EditUserFormData = z.infer<typeof editUserFormSchema>
