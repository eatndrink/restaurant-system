import type { DailyCashBook } from '@/lib/shared/types'
import type { TokenTenantSettings } from '@/lib/shared/types'

import { prisma } from '@/lib/server/prisma'
import { getBusinessDayRange } from '@/lib/server/utils/timezone'

export const cashBookService = {
  async getDailySummary(
    dateStr: string,
    tenantId: string,
    tenantSettings?: TokenTenantSettings | null
  ): Promise<DailyCashBook> {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'
    const { start, end } = getBusinessDayRange(dateStr, timezone)

    // Expense.date is @db.Date (PostgreSQL DATE), query with plain date values
    const expenseDate = new Date(dateStr + 'T00:00:00.000Z')

    const [orders, expenses] = await Promise.all([
      prisma.order.findMany({
        where: {
          tenantId,
          createdAt: { gte: start, lte: end },
          paymentStatus: 'PAID',
        },
        select: {
          paymentMethod: true,
          total: true,
        },
      }),
      prisma.expense.findMany({
        where: {
          tenantId,
          date: expenseDate,
        },
        select: {
          amount: true,
          paymentMethod: true,
          categoryId: true,
          category: { select: { name: true } },
        },
      }),
    ])

    const income = {
      cash: 0,
      card: 0,
      bankTransfer: 0,
      digitalWallet: 0,
      totalRevenue: 0,
      orderCount: orders.length,
    }

    for (const order of orders) {
      const amount = order.total
      income.totalRevenue += amount
      switch (order.paymentMethod) {
        case 'CASH': income.cash += amount; break
        case 'CARD': income.card += amount; break
        case 'BANK_TRANSFER': income.bankTransfer += amount; break
        case 'DIGITAL_WALLET': income.digitalWallet += amount; break
      }
    }

    const expensesByCategory = new Map<string, { categoryName: string; paymentMethod: string; total: number; count: number }>()
    let totalExpenses = 0

    for (const expense of expenses) {
      const key = `${expense.categoryId}-${expense.paymentMethod}`
      const existing = expensesByCategory.get(key)

      if (existing) {
        existing.total += expense.amount
        existing.count += 1
      } else {
        expensesByCategory.set(key, {
          categoryName: expense.category.name,
          paymentMethod: expense.paymentMethod,
          total: expense.amount,
          count: 1,
        })
      }

      totalExpenses += expense.amount
    }

    const cashOut = expenses
      .filter(e => e.paymentMethod === 'CASH')
      .reduce((sum, e) => sum + e.amount, 0)

    return {
      date: dateStr,
      income,
      expenses: {
        items: Array.from(expensesByCategory.values()),
        totalExpenses,
      },
      summary: {
        netProfitLoss: income.totalRevenue - totalExpenses,
        cashIn: income.cash,
        cashOut,
        cashInHand: income.cash - cashOut,
      },
    }
  },
}
