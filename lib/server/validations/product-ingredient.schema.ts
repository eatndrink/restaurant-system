import { z } from 'zod'

export const setProductIngredientSchema = z.object({
  ingredientId: z.string().uuid('Invalid ingredient ID'),
  quantityNeeded: z.number().positive('Quantity must be positive'),
})

export const bulkSetProductIngredientsSchema = z.object({
  ingredients: z.array(setProductIngredientSchema).min(1, 'At least one ingredient is required'),
})

export type SetProductIngredientInput = z.infer<typeof setProductIngredientSchema>
export type BulkSetProductIngredientsInput = z.infer<typeof bulkSetProductIngredientsSchema>
