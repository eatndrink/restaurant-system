import type {
  CreateExpenseRequest,
  UpdateExpenseRequest,
  CreateExpenseCategoryRequest,
  UpdateExpenseCategoryRequest,
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import {
  expenseService,
  expenseCategoryService,
  cashBookService,
} from '@/lib/client/services/expense.service'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

export const EXPENSE_QUERY_KEYS = {
  all: ['expenses'] as const,
  lists: () => [...EXPENSE_QUERY_KEYS.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...EXPENSE_QUERY_KEYS.lists(), filters] as const,
  categories: ['expense-categories'] as const,
  cashBook: (date: string) => ['cash-book', date] as const,
}

// ── Expenses ──────────────────────────────────────────────

export function useExpenses(filters?: {
  sessionId?: string
  categoryId?: string
  paymentMethod?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}, enabled = true) {
  return useQuery({
    queryKey: EXPENSE_QUERY_KEYS.list(filters || {}),
    queryFn: () => expenseService.getAll(filters),
    enabled,
  })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateExpenseRequest) => expenseService.create(data),
    onSuccess: (expense) => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ['cash-book'] })
      handleApiSuccess(expense, 'Expense has been logged', 'Expense Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Log Expense')
    },
  })
}

export function useUpdateExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateExpenseRequest }) =>
      expenseService.update(id, data),
    onSuccess: (expense) => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ['cash-book'] })
      handleApiSuccess(expense, 'Expense has been updated', 'Expense Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Expense')
    },
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => expenseService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ['cash-book'] })
      handleApiSuccess(null, 'Expense has been deleted', 'Expense Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Expense')
    },
  })
}

// ── Categories ────────────────────────────────────────────

export function useExpenseCategories() {
  return useQuery({
    queryKey: EXPENSE_QUERY_KEYS.categories,
    queryFn: () => expenseCategoryService.getAll(),
  })
}

export function useCreateExpenseCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateExpenseCategoryRequest) => expenseCategoryService.create(data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.categories })
      handleApiSuccess(category, `Category "${category.name}" created`, 'Category Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Category')
    },
  })
}

export function useUpdateExpenseCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateExpenseCategoryRequest }) =>
      expenseCategoryService.update(id, data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.categories })
      handleApiSuccess(category, `Category "${category.name}" updated`, 'Category Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Category')
    },
  })
}

export function useDeleteExpenseCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => expenseCategoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.categories })
      handleApiSuccess(null, 'Category has been deleted', 'Category Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Category')
    },
  })
}

// ── Cash Book ─────────────────────────────────────────────

export function useCashBook(date: string, sessionId?: string, enabled = true) {
  return useQuery({
    queryKey: [...EXPENSE_QUERY_KEYS.cashBook(date), sessionId] as const,
    queryFn: () => cashBookService.getDailySummary(date, sessionId),
    enabled: !!date && enabled,
  })
}
