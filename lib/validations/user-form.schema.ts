import { z } from 'zod'

// Frontend-specific validation schemas for forms
export const createUserFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  
  email: z
    .string()
    .email('Please enter a valid email address')
    .min(5, 'Email must be at least 5 characters')
    .max(100, 'Email must not exceed 100 characters'),
  
  pin: z
    .string()
    .optional()
    .refine((val) => !val || (val.length >= 4 && val.length <= 8), {
      message: 'PIN must be between 4-8 characters'
    })
    .refine((val) => !val || /^\d+$/.test(val), {
      message: 'PIN can only contain numbers'
    }),
  
  tenantId: z
    .string()
    .optional()
    .refine((val) => !val || val.length > 0, {
      message: 'Please select a tenant'
    }),
  
  roleIds: z
    .array(z.string())
    .min(1, 'Please select at least one role')
    .max(5, 'Maximum 5 roles allowed'),
  
  // Profile fields (optional for frontend)
  profile: z.object({
    position: z
      .string()
      .max(100, 'Position must not exceed 100 characters')
      .optional(),
    
    phone: z
      .string()
      .optional()
      .refine((val) => !val || /^[\+]?[1-9][\d]{0,15}$/.test(val), {
        message: 'Please enter a valid phone number'
      }),
    
    address: z
      .string()
      .max(255, 'Address must not exceed 255 characters')
      .optional(),
    
    hireDate: z
      .date()
      .optional()
      .refine((val) => !val || val <= new Date(), {
        message: 'Hire date cannot be in the future'
      }),
  }).optional(),
})

export const updateUserFormSchema = createUserFormSchema.partial().extend({
  isActive: z.boolean().optional(),
})

// Quick validation schema for simple operations
export const toggleUserStatusSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
  isActive: z.boolean(),
})

export const deleteUserSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
})

// Form data types
export type CreateUserFormData = z.infer<typeof createUserFormSchema>
export type UpdateUserFormData = z.infer<typeof updateUserFormSchema>
export type ToggleUserStatusData = z.infer<typeof toggleUserStatusSchema>
export type DeleteUserData = z.infer<typeof deleteUserSchema>

// Field validation helpers for real-time validation
export const validateField = {
  name: (value: string) => {
    try {
      createUserFormSchema.shape.name.parse(value)
      return { isValid: true, error: null }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, error: error.issues[0].message }
      }
      return { isValid: false, error: 'Invalid name' }
    }
  },
  
  email: (value: string) => {
    try {
      createUserFormSchema.shape.email.parse(value)
      return { isValid: true, error: null }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, error: error.issues[0].message }
      }
      return { isValid: false, error: 'Invalid email' }
    }
  },
  
  pin: (value: string) => {
    try {
      createUserFormSchema.shape.pin.parse(value)
      return { isValid: true, error: null }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, error: error.issues[0].message }
      }
      return { isValid: false, error: 'Invalid PIN' }
    }
  },
}
