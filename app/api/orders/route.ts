import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError, parseQueryParams } from '@/lib/server/utils/api.utils'
import { createOrderSchema, orderQuerySchema } from '@/lib/server/validations/order.schema'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withPermission, withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('orders.read', async (request: NextRequest, context) => {
  try {
    const queryParams = parseQueryParams(request)

    const validation = validateRequest(orderQuerySchema, queryParams)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    return orderController.getOrders(validation.data!, context)
  } catch (error: any) {
    console.error('❌ Orders GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})

export const POST = withOpenSession('orders.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createOrderSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return orderController.createOrder(validation.data!, context)
  } catch (error: any) {
    console.error('❌ Orders POST route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
