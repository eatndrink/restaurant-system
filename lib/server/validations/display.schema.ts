import { z } from 'zod'

export const displayLoginSchema = z.object({
  outletCode: z.string().min(1, 'Outlet code is required'),
  displayPin: z.string().min(4, 'PIN must be at least 4 digits').max(6, 'PIN must be at most 6 digits').regex(/^\d+$/, 'PIN must contain only digits')
})

export type DisplayLoginInput = z.infer<typeof displayLoginSchema>
