import { z } from 'zod'

const productVariantRowSchema = z.object({
  variantId: z.string().min(1, 'Variant is required'),
  price: z.number().positive('Price must be positive'),
  costPrice: z.number().positive('Cost price must be positive').optional(),
  sku: z.string().optional().or(z.literal('')),
  isAvailable: z.boolean(),
})

export const productFormSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().optional().or(z.literal('')),
  image: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isAvailable: z.boolean(),
  isActive: z.boolean().optional(),
  variants: z.array(productVariantRowSchema).min(1, 'At least one variant is required'),
})

export type ProductFormData = z.infer<typeof productFormSchema>
