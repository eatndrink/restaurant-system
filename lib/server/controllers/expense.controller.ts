import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type {
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseQueryInput,
  CreateExpenseCategoryInput,
  UpdateExpenseCategoryInput,
  CashBookQueryInput,
} from '@/lib/server/validations/expense.schema'

import { NextResponse } from 'next/server'

import { expenseService } from '@/lib/server/services/expense.service'
import { expenseCategoryService } from '@/lib/server/services/expense-category.service'
import { cashBookService } from '@/lib/server/services/cash-book.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const expenseController = {
  // ── Expenses ──────────────────────────────────────────────

  async getExpenses(params: ExpenseQueryInput, context: AuthContext) {
    try {
      const result = await expenseService.getAll(params, context.tenantId!, context.tenantSettings)
      return NextResponse.json(createApiResponse(result))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async getExpenseById(id: string, context: AuthContext) {
    try {
      const expense = await expenseService.getById(id, context.tenantId!)
      if (!expense) {
        return NextResponse.json(createApiError('Expense not found'), { status: 404 })
      }
      return NextResponse.json(createApiResponse(expense))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async createExpense(data: CreateExpenseInput, context: AuthContext) {
    try {
      const expense = await expenseService.create(
        data,
        context.userId,
        context.tenantId!,
        context.tenantSettings,
        context.openSession!.id
      )
      return NextResponse.json(createApiResponse(expense, 'Expense logged'), { status: 201 })
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async updateExpense(id: string, data: UpdateExpenseInput, context: AuthContext) {
    try {
      const expense = await expenseService.update(id, data, context.tenantId!, context.openSession!.id)
      return NextResponse.json(createApiResponse(expense, 'Expense updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async deleteExpense(id: string, context: AuthContext) {
    try {
      await expenseService.delete(id, context.tenantId!, context.openSession!.id)
      return NextResponse.json(createApiResponse(null, 'Expense deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  // ── Categories ────────────────────────────────────────────

  async getCategories(context: AuthContext) {
    try {
      const categories = await expenseCategoryService.getAll(context.tenantId!)
      return NextResponse.json(createApiResponse(categories))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async createCategory(data: CreateExpenseCategoryInput, context: AuthContext) {
    try {
      const category = await expenseCategoryService.create(data, context.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Category created'), { status: 201 })
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async updateCategory(id: string, data: UpdateExpenseCategoryInput, context: AuthContext) {
    try {
      const category = await expenseCategoryService.update(id, data, context.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Category updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async deleteCategory(id: string, context: AuthContext) {
    try {
      await expenseCategoryService.delete(id, context.tenantId!)
      return NextResponse.json(createApiResponse(null, 'Category deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  // ── Cash Book ─────────────────────────────────────────────

  async getCashBook(params: CashBookQueryInput, context: AuthContext) {
    try {
      const cashBook = await cashBookService.getDailySummary(
        params.date,
        context.tenantId!,
        context.tenantSettings,
        params.sessionId
      )
      return NextResponse.json(createApiResponse(cashBook))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
