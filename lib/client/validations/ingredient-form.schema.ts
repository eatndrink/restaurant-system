import { z } from 'zod'

export const createIngredientFormSchema = z.object({
  name: z.string().min(1, 'Ingredient name is required'),
  intakeUnit: z.string().min(1, 'Intake unit is required'),
  usageUnit: z.string().min(1, 'Usage unit is required'),
  conversionRate: z.number().positive('Conversion rate must be positive'),
  currentStock: z.number().min(0, 'Stock cannot be negative').optional(),
  lowStockThreshold: z.number().min(0, 'Threshold cannot be negative').optional(),
  costPerIntakeUnit: z.number().positive('Cost must be positive').optional(),
  supplier: z.string().optional(),
  reportCategoryId: z.string().optional(),
})

export const updateIngredientFormSchema = z.object({
  name: z.string().min(1, 'Ingredient name is required'),
  intakeUnit: z.string().min(1, 'Intake unit is required'),
  usageUnit: z.string().min(1, 'Usage unit is required'),
  conversionRate: z.number().positive('Conversion rate must be positive'),
  lowStockThreshold: z.number().min(0, 'Threshold cannot be negative').optional(),
  costPerIntakeUnit: z.number().positive('Cost must be positive').optional(),
  supplier: z.string().optional(),
  reportCategoryId: z.string().nullable().optional(),
  isActive: z.boolean(),
})

export type CreateIngredientFormData = z.infer<typeof createIngredientFormSchema>
export type UpdateIngredientFormData = z.infer<typeof updateIngredientFormSchema>
