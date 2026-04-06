import { z } from 'zod'

export const createReportCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long'),
})

export const updateReportCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
})

export type CreateReportCategoryInput = z.infer<typeof createReportCategorySchema>
export type UpdateReportCategoryInput = z.infer<typeof updateReportCategorySchema>
