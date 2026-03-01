import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { createExpenseCategorySchema } from '@/lib/server/validations/expense.schema'
import { expenseController } from '@/lib/server/controllers/expense.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('expenses.read', async (_request: NextRequest, context) => {
  try {
    return expenseController.getCategories(context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})

export const POST = withPermission('expenses.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createExpenseCategorySchema, body)

    if (!validation.success) {
      return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
    }

    return expenseController.createCategory(validation.data!, context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})
