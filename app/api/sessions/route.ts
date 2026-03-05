import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { sessionController } from '@/lib/server/controllers/session.controller'
import { listSessionsQuerySchema } from '@/lib/server/validations/session.schema'
import { createApiError, parseQueryParams, validateRequest } from '@/lib/server/utils/api.utils'

export const GET = withPermission(
  ['ingredients.read', 'orders.read', 'expenses.read'],
  async (request: NextRequest, context) => {
    try {
      const queryParams = parseQueryParams(request)
      const validation = validateRequest(listSessionsQuerySchema, queryParams)

      if (!validation.success) {
        return NextResponse.json(createApiError('Invalid query parameters', validation.errors), { status: 400 })
      }

      return sessionController.list(context, validation.data!)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)
