import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError, parseQueryParams } from '@/lib/server/utils/api.utils'
import { expenseQuerySchema, createExpenseSchema } from '@/lib/server/validations/expense.schema'
import { expenseController } from '@/lib/server/controllers/expense.controller'
import { withPermission, withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('expenses.read', async (request: NextRequest, context) => {
  try {
    const queryParams = parseQueryParams(request)
    const validation = validateRequest(expenseQuerySchema, queryParams)

    if (!validation.success) {
      return NextResponse.json(createApiError('Invalid query parameters', validation.errors), { status: 400 })
    }

    return expenseController.getExpenses(validation.data!, context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})

export const POST = withOpenSession('expenses.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createExpenseSchema, body)

    if (!validation.success) {
      return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
    }

    return expenseController.createExpense(validation.data!, context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})
