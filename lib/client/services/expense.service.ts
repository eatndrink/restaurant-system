import type {
  Expense,
  ExpenseCategory,
  CreateExpenseRequest,
  UpdateExpenseRequest,
  CreateExpenseCategoryRequest,
  UpdateExpenseCategoryRequest,
  DailyCashBook,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const expenseService = {
  getAll: async (filters?: {
    sessionId?: string
    categoryId?: string
    paymentMethod?: string
    startDate?: string
    endDate?: string
    page?: number
    limit?: number
  }): Promise<{ expenses: Expense[]; pagination: any }> => {
    const params = new URLSearchParams()
    if (filters) {
      if (filters.sessionId) params.append('sessionId', filters.sessionId)
      if (filters.categoryId) params.append('categoryId', filters.categoryId)
      if (filters.paymentMethod) params.append('paymentMethod', filters.paymentMethod)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.page) params.append('page', filters.page.toString())
      if (filters.limit) params.append('limit', filters.limit.toString())
    }
    const url = `${API_ROUTES.EXPENSES.BASE}${params.toString() ? `?${params.toString()}` : ''}`
    const response = await apiClient.get(url)
    return response.data
  },

  getById: async (id: string): Promise<Expense> => {
    const response = await apiClient.get(API_ROUTES.EXPENSES.BY_ID(id))
    return response.data
  },

  create: async (data: CreateExpenseRequest): Promise<Expense> => {
    const response = await apiClient.post(API_ROUTES.EXPENSES.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateExpenseRequest): Promise<Expense> => {
    const response = await apiClient.patch(API_ROUTES.EXPENSES.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.EXPENSES.BY_ID(id))
  },
}

export const expenseCategoryService = {
  getAll: async (): Promise<ExpenseCategory[]> => {
    const response = await apiClient.get(API_ROUTES.EXPENSE_CATEGORIES.BASE)
    return response.data
  },

  create: async (data: CreateExpenseCategoryRequest): Promise<ExpenseCategory> => {
    const response = await apiClient.post(API_ROUTES.EXPENSE_CATEGORIES.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateExpenseCategoryRequest): Promise<ExpenseCategory> => {
    const response = await apiClient.patch(API_ROUTES.EXPENSE_CATEGORIES.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.EXPENSE_CATEGORIES.BY_ID(id))
  },
}

export const cashBookService = {
  getDailySummary: async (date: string, sessionId?: string): Promise<DailyCashBook> => {
    const params = new URLSearchParams({ date })
    if (sessionId) {
      params.append('sessionId', sessionId)
    }

    const response = await apiClient.get(`${API_ROUTES.CASH_BOOK}?${params.toString()}`)
    return response.data
  },
}
