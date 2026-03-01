import { z } from 'zod'

export const variantIdParamSchema = z.object({
  id: z.string().uuid('Invalid variant ID format'),
})

export const createVariantSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  sortOrder: z.number().int().min(0).default(0),
})

export const updateVariantSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
})

export const variantQuerySchema = z.object({
  search: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export type CreateVariantInput = z.infer<typeof createVariantSchema>
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>
export type VariantQueryInput = z.infer<typeof variantQuerySchema>
