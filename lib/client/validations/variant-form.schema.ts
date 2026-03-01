import { z } from 'zod'

export const variantFormSchema = z.object({
  name: z.string().min(1, 'Variant name is required'),
  sortOrder: z.number().int().min(0),
  isActive: z.boolean().optional(),
})

export type VariantFormData = z.infer<typeof variantFormSchema>
