import { z } from 'zod'

const orderStatusSchema = z.enum(['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'])

const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(-1).max(10000).default(10)
  })
}

export const createOrderItemSchema = z.object({
  productVariantId: commonSchemas.id,
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  notes: z.string().max(500, 'Notes too long').optional()
})

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema
})

export const updateOrderItemsSchema = z.object({
  items: z.array(createOrderItemSchema).min(1, 'At least one item is required')
})

export const processPaymentSchema = z.object({
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']),
  paidAmount: z.number().positive('Paid amount must be positive').optional()
})

const baseOrderSchema = z.object({
  type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY'], {
    error: 'Invalid order type'
  }),
  customerName: z.string().max(100, 'Customer name too long').optional(),
  customerPhone: z.string().max(20, 'Customer phone too long').optional(),
  customerAddress: z.string().trim().max(500, 'Customer address too long').optional(),
  tableId: commonSchemas.id.optional(),
  items: z.array(createOrderItemSchema).min(1, 'At least one item is required')
})

function validateOrderTypeRequirements(
  data: { type: string; tableId?: string; customerAddress?: string },
  ctx: z.RefinementCtx
) {
  if (data.type === 'DINE_IN' && !data.tableId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Table is required for dine-in orders',
      path: ['tableId']
    })
  }

  if (data.type === 'DELIVERY' && !data.customerAddress?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Customer address is required for delivery orders',
      path: ['customerAddress']
    })
  }
}

export const createOrderSchema = baseOrderSchema.superRefine(validateOrderTypeRequirements)

export const createOrderWithPaymentSchema = baseOrderSchema
  .extend(processPaymentSchema.shape)
  .superRefine(validateOrderTypeRequirements)

export const orderQuerySchema = z.object({
  sessionId: commonSchemas.id.optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD').optional(),
  scope: z.enum(['SESSION', 'DATE_AGGREGATE']).optional(),
  status: orderStatusSchema.optional(),
  type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']).optional(),
  search: z.string().optional(),
  startDate: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) || !isNaN(Date.parse(v)),
    'Must be YYYY-MM-DD or a valid ISO datetime'
  ).optional(),
  endDate: z.string().refine(
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) || !isNaN(Date.parse(v)),
    'Must be YYYY-MM-DD or a valid ISO datetime'
  ).optional(),
  ...commonSchemas.pagination.shape
})

export const orderIdParamSchema = z.object({
  id: commonSchemas.id
})

// Type exports
export type CreateOrderItemInput = z.infer<typeof createOrderItemSchema>
export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type CreateOrderWithPaymentInput = z.infer<typeof createOrderWithPaymentSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
export type UpdateOrderItemsInput = z.infer<typeof updateOrderItemsSchema>
export type ProcessPaymentInput = z.infer<typeof processPaymentSchema>
export type OrderQueryInput = z.infer<typeof orderQuerySchema>
export type OrderIdParam = z.infer<typeof orderIdParamSchema>
