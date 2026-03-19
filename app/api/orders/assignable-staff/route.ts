import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('orders.manage', async (_request: NextRequest, context) => {
  try {
    return orderController.getAssignableStaff(context)
  } catch (error: any) {
    console.error('❌ Assignable staff GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
