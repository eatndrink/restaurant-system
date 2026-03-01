import { z } from 'zod'

const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(-1).max(10000).default(10)
  })
}

export const createExpenseCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long')
})

export const updateExpenseCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional()
})

export const createExpenseSchema = z.object({
  categoryId: commonSchemas.id,
  amount: z.number().positive('Amount must be positive'),
  description: z.string().max(500, 'Description too long').optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']),
})

export const updateExpenseSchema = z.object({
  categoryId: commonSchemas.id.optional(),
  amount: z.number().positive('Amount must be positive').optional(),
  description: z.string().max(500).optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']).optional(),
  date: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
    'Date must be in YYYY-MM-DD format'
  ).optional()
})

export const expenseQuerySchema = z.object({
  categoryId: commonSchemas.id.optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']).optional(),
  startDate: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
    'Must be YYYY-MM-DD'
  ).optional(),
  endDate: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
    'Must be YYYY-MM-DD'
  ).optional(),
  ...commonSchemas.pagination.shape
})

export const cashBookQuerySchema = z.object({
  date: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
    'Date must be in YYYY-MM-DD format'
  )
})

export const expenseIdParamSchema = z.object({
  id: commonSchemas.id
})

export const expenseCategoryIdParamSchema = z.object({
  id: commonSchemas.id
})

export type CreateExpenseCategoryInput = z.infer<typeof createExpenseCategorySchema>
export type UpdateExpenseCategoryInput = z.infer<typeof updateExpenseCategorySchema>
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>
export type ExpenseQueryInput = z.infer<typeof expenseQuerySchema>
export type CashBookQueryInput = z.infer<typeof cashBookQuerySchema>
