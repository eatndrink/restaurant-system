import { z } from 'zod'

const stockIntakeRowSchema = z.object({
  ingredientId: z.string().min(1, 'Ingredient is required'),
  ingredientName: z.string().optional(),
  intakeUnit: z.string().optional(),
  quantityInIntakeUnit: z.number().positive('Quantity must be positive'),
  notes: z.string().max(500).optional(),
})

export const stockIntakeFormSchema = z.object({
  items: z.array(stockIntakeRowSchema).min(1, 'Add at least one item'),
})

export type StockIntakeFormData = z.infer<typeof stockIntakeFormSchema>
