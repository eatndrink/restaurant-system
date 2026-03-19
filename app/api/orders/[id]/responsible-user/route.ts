import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { updateOrderResponsibleUserSchema } from '@/lib/server/validations/order.schema'
import { orderController } from '@/lib/server/controllers/order.controller'
import { withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const PATCH = withOpenSession(
  'orders.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      if (!context.isSuperAdmin && !context.permissions.includes('orders.manage')) {
        return NextResponse.json(
          createApiError('Insufficient permissions'),
          { status: 403 }
        )
      }

      const resolvedParams = await params
      const body = await request.json()
      const validation = validateRequest(updateOrderResponsibleUserSchema, body)

      if (!validation.success) {
        return NextResponse.json(
          createApiError('Invalid request data', validation.errors),
          { status: 400 }
        )
      }

      return orderController.updateResponsibleUser(resolvedParams.id, validation.data!, context)
    } catch (error: any) {
      console.error('❌ Order responsible user PATCH route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
