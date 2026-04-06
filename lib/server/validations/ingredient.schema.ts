import { z } from "zod";

export const ingredientIdParamSchema = z.object({
  id: z.string().uuid("Invalid ingredient ID format"),
});

export const createIngredientSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or less"),
  intakeUnit: z.string().min(1, "Intake unit is required").max(30),
  usageUnit: z.string().min(1, "Usage unit is required").max(30),
  conversionRate: z.number().positive("Conversion rate must be positive"),
  currentStock: z.number().min(0, "Stock cannot be negative").default(0),
  lowStockThreshold: z
    .number()
    .min(0, "Threshold cannot be negative")
    .default(0),
  costPerIntakeUnit: z.number().positive("Cost must be positive").optional(),
  supplier: z.string().max(100).optional(),
  reportCategoryId: z.string().uuid().optional(),
});

export const updateIngredientSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  intakeUnit: z.string().min(1).max(30).optional(),
  usageUnit: z.string().min(1).max(30).optional(),
  conversionRate: z.number().positive().optional(),
  lowStockThreshold: z.number().min(0).optional(),
  costPerIntakeUnit: z.number().positive().nullable().optional(),
  supplier: z.string().max(100).nullable().optional(),
  reportCategoryId: z.string().uuid().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const restockIngredientSchema = z.object({
  quantityInIntakeUnit: z.number().positive("Quantity must be positive"),
  notes: z.string().max(500).optional(),
});

export const adjustStockSchema = z.object({
  quantity: z.number().refine((val) => val !== 0, "Quantity cannot be zero"),
  type: z.enum(["ADJUSTMENT", "WASTE"]),
  notes: z.string().max(500).optional(),
});

export const ingredientQuerySchema = z.object({
  search: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const batchAdjustSchema = z.object({
  items: z
    .array(
      z.object({
        ingredientId: z.string().uuid("Invalid ingredient ID"),
        quantity: z
          .number()
          .refine((val) => val !== 0, "Quantity cannot be zero"),
        notes: z.string().max(500).optional(),
      }),
    )
    .min(1, "At least one item is required"),
  type: z.enum(["ADJUSTMENT", "WASTE"]),
});

export const batchRestockSchema = z.object({
  items: z
    .array(
      z.object({
        ingredientId: z.string().uuid("Invalid ingredient ID"),
        quantityInIntakeUnit: z.number().positive("Quantity must be positive"),
        notes: z.string().max(500).optional(),
      }),
    )
    .min(1, "At least one item is required"),
});

const bulkIngredientRowSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  intakeUnit: z.string().min(1, "Intake unit is required").max(30),
  usageUnit: z.string().min(1, "Usage unit is required").max(30),
  conversionRate: z.number().positive("Conversion rate must be positive"),
  currentStock: z
    .number()
    .min(0, "Stock cannot be negative")
    .nullable()
    .optional(),
  lowStockThreshold: z
    .number()
    .min(0, "Threshold cannot be negative")
    .nullable()
    .optional(),
  costPerIntakeUnit: z
    .number()
    .positive("Cost must be positive")
    .nullable()
    .optional(),
  supplier: z.string().max(100).nullable().optional(),
});

export const bulkIngredientValidateSchema = z.object({
  rows: z
    .array(bulkIngredientRowSchema)
    .min(1, "At least one row is required")
    .max(1000, "Maximum 1000 rows"),
});

export const bulkIngredientImportSchema = z.object({
  rows: z
    .array(bulkIngredientRowSchema)
    .min(1, "At least one row is required")
    .max(1000, "Maximum 1000 rows"),
});

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;
export type RestockIngredientInput = z.infer<typeof restockIngredientSchema>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
export type IngredientQueryInput = z.infer<typeof ingredientQuerySchema>;
export type BatchRestockInput = z.infer<typeof batchRestockSchema>;
export type BatchAdjustInput = z.infer<typeof batchAdjustSchema>;
export type BulkIngredientRow = z.infer<typeof bulkIngredientRowSchema>;
export type BulkIngredientValidateInput = z.infer<
  typeof bulkIngredientValidateSchema
>;
export type BulkIngredientImportInput = z.infer<
  typeof bulkIngredientImportSchema
>;
