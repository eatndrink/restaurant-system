import { z } from 'zod'

export const categoryFormSchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  image: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  sortOrder: z.number().int().min(0),
  hotkey: z.string().max(1).optional().or(z.literal('')),
  isActive: z.boolean().optional(),
})

export type CategoryFormData = z.infer<typeof categoryFormSchema>
