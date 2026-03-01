import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { createOrderWithPaymentSchema } from '@/lib/server/validations/order.schema'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const POST = withOpenSession('orders.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createOrderWithPaymentSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return orderController.createOrderWithPayment(validation.data!, context)
  } catch (error: any) {
    console.error('❌ Create order with payment route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
