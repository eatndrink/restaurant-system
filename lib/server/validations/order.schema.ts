import { z } from 'zod'

import {
  getDeliveryChargeValidationError,
  getDiscountValidationError,
  isCurrencyAmount
} from '@/lib/shared/utils/order-pricing'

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

function createCurrencyAmountSchema(message: string) {
  return z.number().refine(
    Number.isFinite,
    'Amount must be a valid number'
  ).refine(
    (value) => value >= 0,
    message
  ).refine(
    isCurrencyAmount,
    'Amount must use at most 2 decimal places'
  )
}

const paymentPayloadShape = {
  paymentMethod: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET']),
  paidAmount: createCurrencyAmountSchema('Paid amount cannot be negative').optional(),
  deliveryCharge: createCurrencyAmountSchema('Delivery charge cannot be negative').optional(),
  discount: createCurrencyAmountSchema('Discount amount cannot be negative').optional(),
  discountReason: z.string().trim().max(255, 'Discount reason too long').optional()
}

function validateDiscountFields(
  data: { discount?: number; discountReason?: string },
  ctx: z.RefinementCtx
) {
  const discountError = getDiscountValidationError({
    discount: data.discount,
    discountReason: data.discountReason
  })

  if (!discountError) {
    return
  }

  const hasReasonWithoutDiscount =
    (data.discount ?? 0) === 0 &&
    typeof data.discountReason === 'string' &&
    data.discountReason.trim().length > 0

  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message: discountError,
    path: hasReasonWithoutDiscount ? ['discountReason'] : ['discount']
  })
}

export const processPaymentSchema = z.object({
  ...paymentPayloadShape,
  prepay: z.boolean().optional().default(false)
}).superRefine(validateDiscountFields)

const baseOrderSchema = z.object({
  type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY'], {
    error: 'Invalid order type'
  }),
  customerName: z.string().max(100, 'Customer name too long').optional(),
  customerPhone: z.string().max(20, 'Customer phone too long').optional(),
  customerAddress: z.string().trim().max(500, 'Customer address too long').optional(),
  deliveryCharge: createCurrencyAmountSchema('Delivery charge cannot be negative').optional(),
  tableId: commonSchemas.id.optional(),
  responsibleUserId: commonSchemas.id.optional(),
  items: z.array(createOrderItemSchema).min(1, 'At least one item is required')
})

function validateOrderTypeRequirements(
  data: { type: string; tableId?: string; customerPhone?: string; deliveryCharge?: number },
  ctx: z.RefinementCtx
) {
  if (data.type === 'DINE_IN' && !data.tableId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Table is required for dine-in orders',
      path: ['tableId']
    })
  }

  if (data.type === 'DELIVERY' && !data.customerPhone?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Customer phone is required for delivery orders',
      path: ['customerPhone']
    })
  }

  const deliveryChargeError = getDeliveryChargeValidationError({
    orderType: data.type,
    deliveryCharge: data.deliveryCharge,
    required: false
  })

  if (deliveryChargeError) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: deliveryChargeError,
      path: ['deliveryCharge']
    })
  }
}

export const createOrderSchema = baseOrderSchema.superRefine(validateOrderTypeRequirements)

export const createOrderWithPaymentSchema = baseOrderSchema
  .extend({
    ...paymentPayloadShape,
    prepay: z.boolean().optional().default(false)
  })
  .superRefine((data, ctx) => {
    validateOrderTypeRequirements(data, ctx)
    validateDiscountFields(data, ctx)

    const deliveryChargeError = getDeliveryChargeValidationError({
      orderType: data.type,
      deliveryCharge: data.deliveryCharge,
      required: false
    })

    if (deliveryChargeError) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: deliveryChargeError,
        path: ['deliveryCharge']
      })
    }
  })

export const updateOrderMetadataSchema = z.object({
  customerName: z.string().trim().max(100, 'Customer name too long').optional(),
  customerPhone: z.string().trim().max(20, 'Customer phone too long').optional(),
  customerAddress: z.string().trim().max(500, 'Customer address too long').optional(),
  deliveryCharge: createCurrencyAmountSchema('Delivery charge cannot be negative').optional()
}).refine(
  (data) => (
    data.customerName !== undefined ||
    data.customerPhone !== undefined ||
    data.customerAddress !== undefined ||
    data.deliveryCharge !== undefined
  ),
  {
    message: 'At least one metadata field must be provided'
  }
)

export const updateOrderResponsibleUserSchema = z.object({
  responsibleUserId: commonSchemas.id
})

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
export type UpdateOrderMetadataInput = z.infer<typeof updateOrderMetadataSchema>
export type UpdateOrderResponsibleUserInput = z.infer<typeof updateOrderResponsibleUserSchema>
export type ProcessPaymentInput = z.infer<typeof processPaymentSchema>
export type OrderQueryInput = z.infer<typeof orderQuerySchema>
export type OrderIdParam = z.infer<typeof orderIdParamSchema>
