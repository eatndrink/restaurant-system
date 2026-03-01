import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { updateExpenseCategorySchema } from '@/lib/server/validations/expense.schema'
import { expenseController } from '@/lib/server/controllers/expense.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const PATCH = withPermission(
  'expenses.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      const body = await request.json()
      const validation = validateRequest(updateExpenseCategorySchema, body)

      if (!validation.success) {
        return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
      }

      return expenseController.updateCategory(id, validation.data!, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)

export const DELETE = withPermission(
  'expenses.delete',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      return expenseController.deleteCategory(id, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)
