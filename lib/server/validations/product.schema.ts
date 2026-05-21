import { z } from "zod";

const variantIngredientSchema = z.object({
  ingredientId: z.string().uuid("Invalid ingredient ID"),
  quantityNeeded: z.number().positive("Quantity must be positive"),
});

export const productIdParamSchema = z.object({
  id: z.string().uuid("Invalid product ID format"),
});

const productVariantInputSchema = z.object({
  variantId: z.string().uuid("Invalid variant ID"),
  price: z.number().positive("Price must be positive"),
  costPrice: z.number().positive("Cost price must be positive").optional(),
  sku: z.string().max(50).optional(),
  isAvailable: z.boolean().default(true),
  ingredients: z.array(variantIngredientSchema).optional(),
});

export const createProductSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be 200 characters or less"),
  categoryId: z.string().uuid("Invalid category ID"),
  description: z.string().max(1000).optional(),
  image: z.string().url("Must be a valid URL").optional(),
  imageUploadId: z.string().uuid("Invalid image upload ID").optional(),
  removeImage: z.boolean().optional(),
  isAvailable: z.boolean().default(true),
  excludeFromKOT: z.boolean().default(false),
  prepTime: z.number().int().min(1).max(120).default(15),
  variants: z
    .array(productVariantInputSchema)
    .min(1, "At least one variant is required"),
});

const updateProductVariantInputSchema = z.object({
  id: z.string().uuid().optional(),
  variantId: z.string().uuid("Invalid variant ID"),
  price: z.number().positive("Price must be positive"),
  costPrice: z
    .number()
    .positive("Cost price must be positive")
    .nullable()
    .optional(),
  sku: z.string().max(50).nullable().optional(),
  isAvailable: z.boolean().optional(),
  ingredients: z.array(variantIngredientSchema).optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  categoryId: z.string().uuid().optional(),
  description: z.string().max(1000).nullable().optional(),
  image: z.string().url().nullable().optional(),
  imageUploadId: z.string().uuid("Invalid image upload ID").optional(),
  removeImage: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  excludeFromKOT: z.boolean().optional(),
  prepTime: z.number().int().min(1).max(120).optional(),
  variants: z.array(updateProductVariantInputSchema).min(1).optional(),
  updatedAt: z.string().datetime().optional(),
});

export const productQuerySchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  isActive: z.coerce.boolean().optional(),
  isAvailable: z.coerce.boolean().optional(),
  fetchAll: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

const bulkRecipeRowSchema = z.object({
  productName: z.string().optional(),
  variantName: z.string().optional(),
  productVariantId: z.string().min(1, "Product variant ID is required"),
  ingredientName: z.string().min(1, "Ingredient name is required").max(100),
  quantityNeeded: z.number().positive("Quantity must be positive"),
});

export const bulkRecipeValidateSchema = z.object({
  rows: z
    .array(bulkRecipeRowSchema)
    .min(1, "At least one row is required")
    .max(1000, "Maximum 1000 rows"),
});

export const bulkRecipeImportSchema = z.object({
  rows: z
    .array(bulkRecipeRowSchema)
    .min(1, "At least one row is required")
    .max(1000, "Maximum 1000 rows"),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type BulkRecipeRow = z.infer<typeof bulkRecipeRowSchema>;
export type BulkRecipeValidateInput = z.infer<typeof bulkRecipeValidateSchema>;
export type BulkRecipeImportInput = z.infer<typeof bulkRecipeImportSchema>;
