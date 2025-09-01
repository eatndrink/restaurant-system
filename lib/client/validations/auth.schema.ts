import { z } from 'zod'

// Client-side auth validation schemas
export const loginFormSchema = z.object({
  tenantId: z.string().optional().nullable(),
  userId: z.string().min(1, 'Please select an employee'),
  pin: z.string()
    .length(6, 'PIN must be exactly 6 digits')
    .regex(/^\d+$/, 'PIN must contain only numbers')
})

export type LoginFormData = z.infer<typeof loginFormSchema>
