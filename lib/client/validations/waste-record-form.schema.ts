import { z } from 'zod'

const wasteRecordRowSchema = z.object({
  ingredientId: z.string().min(1, 'Ingredient is required'),
  ingredientName: z.string().optional(),
  usageUnit: z.string().optional(),
  quantity: z.number().positive('Quantity must be positive'),
  notes: z.string().max(500).optional(),
})

export const wasteRecordFormSchema = z.object({
  items: z.array(wasteRecordRowSchema).min(1, 'Add at least one item'),
})

export type WasteRecordFormData = z.infer<typeof wasteRecordFormSchema>
