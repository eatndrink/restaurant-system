import { z } from 'zod'

const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID'),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
}

export const createOrderItemSchema = z.object({
  productId: commonSchemas.id,
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  notes: z.string().max(500, 'Notes too long').optional()
})

export const createOrderSchema = z.object({
  type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY'], {
    errorMap: () => ({ message: 'Invalid order type' })
  }),
  customerName: z.string().max(100, 'Customer name too long').optional(),
  tableId: commonSchemas.id.optional(),
  items: z.array(createOrderItemSchema).min(1, 'At least one item is required')
}).refine(
  (data) => {
    // If type is DINE_IN and tableId is provided, it's valid
    // If type is not DINE_IN, tableId is optional
    if (data.type === 'DINE_IN' && data.tableId) return true
    if (data.type !== 'DINE_IN') return true
    return false
  },
  {
    message: 'Table is required for dine-in orders',
    path: ['tableId']
  }
)

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'])
})

export const updateOrderItemsSchema = z.object({
  items: z.array(createOrderItemSchema).min(1, 'At least one item is required')
})

export const processPaymentSchema = z.object({
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']),
  paidAmount: z.number().positive('Paid amount must be positive').optional()
})

export const orderQuerySchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED']).optional(),
  type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']).optional(),
  search: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  ...commonSchemas.pagination.shape
})

export const orderIdParamSchema = z.object({
  id: commonSchemas.id
})

// Type exports
export type CreateOrderItemInput = z.infer<typeof createOrderItemSchema>
export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
export type UpdateOrderItemsInput = z.infer<typeof updateOrderItemsSchema>
export type ProcessPaymentInput = z.infer<typeof processPaymentSchema>
export type OrderQueryInput = z.infer<typeof orderQuerySchema>
export type OrderIdParam = z.infer<typeof orderIdParamSchema>
