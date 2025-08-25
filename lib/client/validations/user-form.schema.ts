import { z } from 'zod'

// Add user form validation schema
export const addUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  pin: z.string().min(4, 'PIN must be at least 4 digits').max(8, 'PIN must be at most 8 digits'),
  roleId: z.string().min(1, 'Role is required'),
})

// Edit user form validation schema  
export const editUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  pin: z.string().optional(),
  roleIds: z.array(z.string()).min(1, 'Please select at least one role'),
  isActive: z.boolean(),
})

// Form data types
export type AddUserFormData = z.infer<typeof addUserFormSchema>
export type EditUserFormData = z.infer<typeof editUserFormSchema>
