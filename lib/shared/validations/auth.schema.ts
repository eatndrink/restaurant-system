import { z } from 'zod'

// Define common schemas locally to avoid circular imports
const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pin: z.string().length(6, 'PIN must be exactly 6 digits').regex(/^\d+$/, 'PIN must contain only numbers')
}

// Authentication schemas
export const loginCredentialsSchema = z.object({
  tenantId: commonSchemas.id.optional().nullable(),
  userId: commonSchemas.id,
  pin: commonSchemas.pin
})

export const changePinSchema = z.object({
  currentPin: commonSchemas.pin,
  newPin: commonSchemas.pin
}).refine(data => data.currentPin !== data.newPin, {
  message: "New PIN must be different from current PIN",
  path: ["newPin"]
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
})

export const sessionSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  expiresAt: z.coerce.date()
})

// Type exports
export type LoginCredentials = z.infer<typeof loginCredentialsSchema>
export type ChangePinRequest = z.infer<typeof changePinSchema>
export type RefreshTokenRequest = z.infer<typeof refreshTokenSchema>
export type SessionRequest = z.infer<typeof sessionSchema>
