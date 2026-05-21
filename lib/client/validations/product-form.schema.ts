import { z } from 'zod'

const variantIngredientRowSchema = z.object({
  ingredientId: z.string().min(1, 'Ingredient is required'),
  ingredientName: z.string().optional(),
  quantityNeeded: z.number().positive('Quantity must be positive'),
  usageUnit: z.string().optional(),
})

const productVariantRowSchema = z.object({
  id: z.string().uuid().optional(),
  variantId: z.string().min(1, 'Variant is required'),
  price: z.number().positive('Price must be positive'),
  costPrice: z.number().positive('Cost price must be positive').optional(),
  sku: z.string().optional().or(z.literal('')),
  isAvailable: z.boolean(),
  ingredients: z.array(variantIngredientRowSchema).optional(),
})

export const productFormSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().optional().or(z.literal('')),
  isAvailable: z.boolean(),
  isActive: z.boolean().optional(),
  excludeFromKOT: z.boolean().optional(),
  prepTime: z.number().int().min(1, 'Must be at least 1 minute').max(120, 'Max 120 minutes').optional(),
  variants: z.array(productVariantRowSchema).min(1, 'At least one variant is required'),
})

export type ProductFormData = z.infer<typeof productFormSchema>
