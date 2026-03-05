import { z } from 'zod'

export const categoryIdParamSchema = z.object({
  id: z.string().uuid('Invalid category ID format'),
})

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  image: z.string().url('Must be a valid URL').optional(),
  sortOrder: z.number().int().min(0).default(0),
  hotkey: z.string().max(1).optional(),
})

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  image: z.string().url().nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  hotkey: z.string().max(1).nullable().optional(),
  isActive: z.boolean().optional(),
})

export const categoryQuerySchema = z.object({
  search: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type CategoryQueryInput = z.infer<typeof categoryQuerySchema>
