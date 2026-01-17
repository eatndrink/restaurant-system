import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import {
  updateOrderStatusSchema,
  updateOrderItemsSchema,
  processPaymentSchema
} from '@/lib/server/validations/order.schema'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission(
  'orders.read',
  async (_request: NextRequest, context, { params }: { params: { id: string } }) => {
    try {
      return orderController.getOrderById(context, params)
    } catch (error: any) {
      console.error('❌ Order GET route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const PATCH = withPermission(
  'orders.update',
  async (request: NextRequest, context, { params }: { params: { id: string } }) => {
    try {
      const body = await request.json()

      // Determine which type of update based on body content
      if (body.status) {
        // Status update
        const validation = validateRequest(updateOrderStatusSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.updateOrderStatus(params.id, validation.data!, context)
      } else if (body.items) {
        // Items update
        const validation = validateRequest(updateOrderItemsSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.updateOrderItems(params.id, validation.data!, context)
      } else if (body.paymentMethod) {
        // Payment processing
        const validation = validateRequest(processPaymentSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.processPayment(params.id, validation.data!, context)
      } else {
        return NextResponse.json(
          createApiError('Invalid update type'),
          { status: 400 }
        )
      }
    } catch (error: any) {
      console.error('❌ Order PATCH route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const DELETE = withPermission(
  'orders.delete',
  async (_request: NextRequest, context, { params }: { params: { id: string } }) => {
    try {
      return orderController.cancelOrder(context, params)
    } catch (error: any) {
      console.error('❌ Order DELETE route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
