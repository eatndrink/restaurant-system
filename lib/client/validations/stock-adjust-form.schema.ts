import { z } from 'zod'

const stockAdjustRowSchema = z.object({
  ingredientId: z.string().min(1, 'Ingredient is required'),
  ingredientName: z.string().optional(),
  usageUnit: z.string().optional(),
  quantity: z.number().refine((val) => val !== 0, 'Quantity cannot be zero'),
  notes: z.string().max(500).optional(),
})

export const stockAdjustFormSchema = z.object({
  items: z.array(stockAdjustRowSchema).min(1, 'Add at least one item'),
})

export type StockAdjustFormData = z.infer<typeof stockAdjustFormSchema>
