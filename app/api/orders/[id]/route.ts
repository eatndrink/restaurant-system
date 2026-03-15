import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import {
  updateOrderStatusSchema,
  updateOrderItemsSchema,
  updateOrderMetadataSchema,
  processPaymentSchema
} from '@/lib/server/validations/order.schema'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withPermission, withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission(
  'orders.read',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params
      return orderController.getOrderById(context, resolvedParams)
    } catch (error: any) {
      console.error('❌ Order GET route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const PATCH = withOpenSession(
  'orders.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params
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

        return orderController.updateOrderStatus(resolvedParams.id, validation.data!, context)
      } else if (body.items) {
        // Items update
        const validation = validateRequest(updateOrderItemsSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.updateOrderItems(resolvedParams.id, validation.data!, context)
      } else if (body.paymentMethod) {
        // Payment processing
        const validation = validateRequest(processPaymentSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.processPayment(resolvedParams.id, validation.data!, context)
      } else if (
        Object.prototype.hasOwnProperty.call(body, 'customerName') ||
        Object.prototype.hasOwnProperty.call(body, 'customerPhone') ||
        Object.prototype.hasOwnProperty.call(body, 'customerAddress') ||
        Object.prototype.hasOwnProperty.call(body, 'deliveryCharge')
      ) {
        // Metadata update
        const validation = validateRequest(updateOrderMetadataSchema, body)

        if (!validation.success) {
          return NextResponse.json(
            createApiError('Invalid request data', validation.errors),
            { status: 400 }
          )
        }

        return orderController.updateOrderMetadata(resolvedParams.id, validation.data!, context)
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

export const DELETE = withOpenSession(
  'orders.delete',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params
      return orderController.cancelOrder(context, resolvedParams)
    } catch (error: any) {
      console.error('❌ Order DELETE route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
