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

// Type exports
export type LoginCredentials = z.infer<typeof loginCredentialsSchema>
