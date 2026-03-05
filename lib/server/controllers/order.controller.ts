import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse } from 'next/server'

import {
  CreateOrderInput,
  CreateOrderWithPaymentInput,
  UpdateOrderStatusInput,
  UpdateOrderItemsInput,
  ProcessPaymentInput,
  type OrderQueryInput,
  orderIdParamSchema
} from '@/lib/server/validations/order.schema'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { orderService } from '@/lib/server/services/order.service'

export const orderController = {
  async getOrders(queryParams: OrderQueryInput, context: AuthContext) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const result = await orderService.getOrders(queryParams, tenantId, context.tenantSettings)

      return NextResponse.json(createApiResponse(result, 'Orders retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting orders:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve orders', error.message),
        { status: 500 }
      )
    }
  },

  async createOrder(validatedData: CreateOrderInput, context: AuthContext) {
    try {
      const userId = context.userId
      const tenantId = context.tenantId
      const tenantSettings = context.tenantSettings

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.createOrder(
        validatedData,
        userId,
        tenantId,
        tenantSettings,
        context.openSession!.id
      )

      return NextResponse.json(
        createApiResponse(order, 'Order created successfully'),
        { status: 201 }
      )
    } catch (error: any) {
      console.error('Error creating order:', error)
      return NextResponse.json(
        createApiError('Failed to create order', error.message),
        { status: 400 }
      )
    }
  },

  async createOrderWithPayment(validatedData: CreateOrderWithPaymentInput, context: AuthContext) {
    try {
      const userId = context.userId
      const tenantId = context.tenantId
      const tenantSettings = context.tenantSettings

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.createOrderWithPayment(
        validatedData,
        userId,
        tenantId,
        tenantSettings,
        context.openSession!.id
      )

      return NextResponse.json(
        createApiResponse(order, 'Order created and payment processed'),
        { status: 201 }
      )
    } catch (error: any) {
      console.error('Error creating order with payment:', error)
      return NextResponse.json(
        createApiError('Failed to create order', error.message),
        { status: 400 }
      )
    }
  },

  async getOrderById(context: AuthContext, params: { id: string }) {
    try {
      const { id } = orderIdParamSchema.parse(params)
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.getOrderById(id, tenantId)

      if (!order) {
        return NextResponse.json(
          createApiError('Order not found'),
          { status: 404 }
        )
      }

      return NextResponse.json(createApiResponse(order, 'Order retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting order:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve order', error.message),
        { status: 500 }
      )
    }
  },

  async updateOrderStatus(
    orderId: string,
    validatedData: UpdateOrderStatusInput,
    context: AuthContext
  ) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.updateOrderStatus(orderId, validatedData, tenantId, context.openSession!.id)

      return NextResponse.json(createApiResponse(order, 'Order status updated successfully'))
    } catch (error: any) {
      console.error('Error updating order status:', error)
      return NextResponse.json(
        createApiError('Failed to update order status', error.message),
        { status: 400 }
      )
    }
  },

  async updateOrderItems(
    orderId: string,
    validatedData: UpdateOrderItemsInput,
    context: AuthContext
  ) {
    try {
      const tenantId = context.tenantId
      const tenantSettings = context.tenantSettings

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.updateOrderItems(
        orderId,
        validatedData,
        tenantId,
        tenantSettings,
        context.openSession!.id
      )

      return NextResponse.json(createApiResponse(order, 'Order items updated successfully'))
    } catch (error: any) {
      console.error('Error updating order items:', error)
      return NextResponse.json(
        createApiError('Failed to update order items', error.message),
        { status: 400 }
      )
    }
  },

  async processPayment(
    orderId: string,
    validatedData: ProcessPaymentInput,
    context: AuthContext
  ) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.processPayment(orderId, validatedData, tenantId, context.openSession!.id)

      return NextResponse.json(createApiResponse(order, 'Payment processed successfully'))
    } catch (error: any) {
      console.error('Error processing payment:', error)
      return NextResponse.json(
        createApiError('Failed to process payment', error.message),
        { status: 400 }
      )
    }
  },

  async cancelOrder(context: AuthContext, params: { id: string }) {
    try {
      const { id } = orderIdParamSchema.parse(params)
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const order = await orderService.cancelOrder(id, tenantId, context.openSession!.id)

      return NextResponse.json(createApiResponse(order, 'Order cancelled successfully'))
    } catch (error: any) {
      console.error('Error cancelling order:', error)
      return NextResponse.json(
        createApiError('Failed to cancel order', error.message),
        { status: 400 }
      )
    }
  }
}
