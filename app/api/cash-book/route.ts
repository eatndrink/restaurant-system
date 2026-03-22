import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError, parseQueryParams } from '@/lib/server/utils/api.utils'
import { cashBookQuerySchema } from '@/lib/server/validations/expense.schema'
import { expenseController } from '@/lib/server/controllers/expense.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('cashbook.read', async (request: NextRequest, context) => {
  try {
    const queryParams = parseQueryParams(request)
    const validation = validateRequest(cashBookQuerySchema, queryParams)

    if (!validation.success) {
      return NextResponse.json(createApiError('Invalid query parameters', validation.errors), { status: 400 })
    }

    return expenseController.getCashBook(validation.data!, context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})
