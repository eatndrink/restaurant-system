import type { DailyCashBook, TokenTenantSettings } from '@/lib/shared/types'

import { prisma } from '@/lib/server/prisma'
import { AppError } from '@/lib/server/errors/app-error'
import { getBusinessDayRange, getDateStrInTimezone } from '@/lib/server/utils/timezone'

const INCLUDE_LEGACY_NULL_SESSION_DATA = true

function toDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`)
}

async function getSessionsForBusinessDate(tenantId: string, dateStr: string, timezone: string) {
  const { start, end } = getBusinessDayRange(dateStr, timezone)

  return prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: {
        gte: start,
        lte: end,
      },
    },
    select: {
      id: true,
      openedAt: true,
      openingCash: true,
    },
  })
}

export const cashBookService = {
  async getDailySummary(
    dateStr: string,
    tenantId: string,
    tenantSettings?: TokenTenantSettings | null,
    sessionId?: string
  ): Promise<DailyCashBook> {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'

    let reportDate = dateStr
    let sessionCount = 0
    let openingCash = 0

    let ordersWhere: any = {
      tenantId,
      paymentStatus: 'PAID',
    }

    let expensesWhere: any = {
      tenantId,
    }

    if (sessionId) {
      const session = await prisma.businessSession.findFirst({
        where: {
          id: sessionId,
          tenantId,
        },
        select: {
          id: true,
          openedAt: true,
          openingCash: true,
        },
      })

      if (!session) {
        throw new AppError('SESSION_NOT_FOUND', 'Session not found.', 404)
      }

      reportDate = getDateStrInTimezone(session.openedAt, timezone)
      sessionCount = 1
      openingCash = session.openingCash ?? 0

      ordersWhere = {
        ...ordersWhere,
        sessionId: session.id,
      }

      expensesWhere = {
        ...expensesWhere,
        sessionId: session.id,
      }
    } else {
      const sessions = await getSessionsForBusinessDate(tenantId, dateStr, timezone)
      const sessionIds = sessions.map((session) => session.id)
      const { start, end } = getBusinessDayRange(dateStr, timezone)
      const expenseDate = toDateOnly(dateStr)
      const orderScopeOr: any[] = []
      const expenseScopeOr: any[] = []

      sessionCount = sessions.length
      openingCash = sessions.reduce((sum, session) => sum + (session.openingCash ?? 0), 0)

      if (sessionIds.length > 0) {
        orderScopeOr.push({ sessionId: { in: sessionIds } })
        expenseScopeOr.push({ sessionId: { in: sessionIds } })
      }

      if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
        orderScopeOr.push({
          sessionId: null,
          createdAt: { gte: start, lte: end },
        })

        expenseScopeOr.push({
          sessionId: null,
          date: expenseDate,
        })
      }

      if (orderScopeOr.length > 0) {
        ordersWhere.OR = orderScopeOr
      } else {
        ordersWhere.sessionId = { in: [] as string[] }
      }

      if (expenseScopeOr.length > 0) {
        expensesWhere.OR = expenseScopeOr
      } else {
        expensesWhere.sessionId = { in: [] as string[] }
      }
    }

    const [orders, expenses] = await Promise.all([
      prisma.order.findMany({
        where: ordersWhere,
        select: {
          paymentMethod: true,
          total: true,
        },
      }),
      prisma.expense.findMany({
        where: expensesWhere,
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
        case 'CASH':
          income.cash += amount
          break
        case 'CARD':
          income.card += amount
          break
        case 'BANK_TRANSFER':
          income.bankTransfer += amount
          break
        case 'DIGITAL_WALLET':
          income.digitalWallet += amount
          break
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
      .filter((expense) => expense.paymentMethod === 'CASH')
      .reduce((sum, expense) => sum + expense.amount, 0)

    return {
      date: reportDate,
      sessionId: sessionId ?? null,
      sessionCount,
      income,
      expenses: {
        items: Array.from(expensesByCategory.values()),
        totalExpenses,
      },
      summary: {
        openingCash,
        netProfitLoss: income.totalRevenue - totalExpenses,
        cashIn: income.cash,
        cashOut,
        cashInHand: openingCash + income.cash - cashOut,
      },
    }
  },
}
