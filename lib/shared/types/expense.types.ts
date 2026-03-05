export interface ExpenseCategory {
  id: string
  name: string
  isDefault: boolean
  isActive: boolean
}

export interface Expense {
  id: string
  sessionId: string | null
  amount: number
  description: string | null
  paymentMethod: string
  date: string
  categoryId: string
  categoryName: string
  createdById: string
  createdByName: string
  createdAt: string
}

export interface CreateExpenseCategoryRequest {
  name: string
}

export interface UpdateExpenseCategoryRequest {
  name?: string
  isActive?: boolean
}

export interface CreateExpenseRequest {
  categoryId: string
  amount: number
  description?: string
  paymentMethod: 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'DIGITAL_WALLET'
}

export interface UpdateExpenseRequest {
  categoryId?: string
  amount?: number
  description?: string
  paymentMethod?: 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'DIGITAL_WALLET'
}

export interface DailyCashBook {
  date: string
  sessionId?: string | null
  sessionCount?: number
  income: {
    cash: number
    card: number
    bankTransfer: number
    digitalWallet: number
    totalRevenue: number
    orderCount: number
  }
  expenses: {
    items: Array<{
      categoryName: string
      paymentMethod: string
      total: number
      count: number
    }>
    totalExpenses: number
  }
  summary: {
    openingCash: number
    netProfitLoss: number
    cashIn: number
    cashOut: number
    cashInHand: number
  }
}
