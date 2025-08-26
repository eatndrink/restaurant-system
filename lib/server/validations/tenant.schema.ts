import { z } from 'zod'

// Simple schema for basic tenant list (backward compatibility)
export const basicTenantQuerySchema = z.object({})

// Type exports
export type BasicTenantQuery = z.infer<typeof basicTenantQuerySchema>
