import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { updateExpenseSchema } from '@/lib/server/validations/expense.schema'
import { expenseController } from '@/lib/server/controllers/expense.controller'
import { withPermission, withOpenSession } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission(
  'expenses.read',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      return expenseController.getExpenseById(id, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)

export const PATCH = withOpenSession(
  'expenses.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      const body = await request.json()
      const validation = validateRequest(updateExpenseSchema, body)

      if (!validation.success) {
        return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
      }

      return expenseController.updateExpense(id, validation.data!, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)

export const DELETE = withOpenSession(
  'expenses.delete',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      return expenseController.deleteExpense(id, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)
