import type { Expense, TokenTenantSettings } from '@/lib/shared/types'
import type {
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseQueryInput,
} from '@/lib/server/validations/expense.schema'

import { prisma } from '@/lib/server/prisma'
import { AppError } from '@/lib/server/errors/app-error'
import { getBusinessDayRange, getDateStrInTimezone } from '@/lib/server/utils/timezone'

const INCLUDE_LEGACY_NULL_SESSION_DATA = true

function toDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`)
}

function toExpense(row: any): Expense {
  return {
    id: row.id,
    sessionId: row.sessionId ?? null,
    amount: row.amount,
    description: row.description ?? null,
    paymentMethod: row.paymentMethod,
    date: row.date instanceof Date
      ? row.date.toISOString().split('T')[0]
      : row.date,
    categoryId: row.categoryId,
    categoryName: row.category?.name ?? '',
    createdById: row.createdById,
    createdByName: row.createdBy?.name ?? '',
    createdAt: row.createdAt.toISOString(),
  }
}

const expenseInclude = {
  category: { select: { name: true } },
  createdBy: { select: { name: true } },
}

async function getSessionIdsForDateRange(
  tenantId: string,
  startDate: string,
  endDate: string,
  timezone: string
): Promise<string[]> {
  const { start } = getBusinessDayRange(startDate, timezone)
  const { end } = getBusinessDayRange(endDate, timezone)

  const sessions = await prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: {
        gte: start,
        lte: end,
      },
    },
    select: { id: true },
  })

  return sessions.map((session) => session.id)
}

export const expenseService = {
  async getAll(
    params: ExpenseQueryInput,
    tenantId: string,
    tenantSettings?: TokenTenantSettings | null,
  ) {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'
    const {
      page = 1,
      limit = 10,
      sessionId,
      categoryId,
      paymentMethod,
      startDate,
      endDate,
    } = params

    const where: any = { tenantId }

    if (sessionId) {
      where.sessionId = sessionId
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod
    }

    if (!sessionId && (startDate || endDate)) {
      const rangeStart = startDate || endDate!
      const rangeEnd = endDate || startDate!
      const dateRange = {
        gte: toDateOnly(rangeStart),
        lte: toDateOnly(rangeEnd),
      }
      const sessionIds = await getSessionIdsForDateRange(tenantId, rangeStart, rangeEnd, timezone)
      const scopeOr: any[] = []

      if (sessionIds.length > 0) {
        scopeOr.push({ sessionId: { in: sessionIds } })
      }

      if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
        scopeOr.push({
          sessionId: null,
          date: dateRange,
        })
      }

      if (scopeOr.length > 0) {
        where.OR = scopeOr
      } else {
        where.sessionId = { in: [] as string[] }
      }
    }

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: expenseInclude,
        orderBy: { createdAt: 'desc' },
        skip: limit === -1 ? undefined : (page - 1) * limit,
        take: limit === -1 ? undefined : limit,
      }),
      prisma.expense.count({ where }),
    ])

    return {
      expenses: expenses.map(toExpense),
      pagination: {
        page,
        limit,
        total,
        totalPages: limit === -1 ? 1 : Math.ceil(total / limit),
      },
    }
  },

  async getById(id: string, tenantId: string): Promise<Expense | null> {
    const expense = await prisma.expense.findFirst({
      where: { id, tenantId },
      include: expenseInclude,
    })

    return expense ? toExpense(expense) : null
  },

  async create(
    data: CreateExpenseInput,
    userId: string,
    tenantId: string,
    tenantSettings: TokenTenantSettings | null | undefined,
    openSessionId: string
  ): Promise<Expense> {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'

    const session = await prisma.businessSession.findFirst({
      where: {
        id: openSessionId,
        tenantId,
        status: 'OPEN',
      },
      select: {
        openedAt: true,
      },
    })

    if (!session) {
      throw new AppError(
        'SESSION_NOT_OPEN',
        'No current open session. Please open a session first.',
        409
      )
    }

    const businessDate = getDateStrInTimezone(session.openedAt, timezone)

    const expense = await prisma.expense.create({
      data: {
        tenantId,
        sessionId: openSessionId,
        categoryId: data.categoryId,
        amount: data.amount,
        description: data.description,
        paymentMethod: data.paymentMethod,
        date: toDateOnly(businessDate),
        createdById: userId,
      },
      include: expenseInclude,
    })

    return toExpense(expense)
  },

  async update(
    id: string,
    data: UpdateExpenseInput,
    tenantId: string,
    openSessionId: string
  ): Promise<Expense> {
    const existingExpense = await prisma.expense.findFirst({
      where: { id, tenantId },
      select: { id: true, sessionId: true },
    })

    if (!existingExpense) {
      throw new Error('Expense not found')
    }

    if (existingExpense.sessionId !== openSessionId) {
      throw new AppError(
        'EXPENSE_SESSION_MISMATCH',
        'This expense belongs to a different/closed session and cannot be changed.',
        409
      )
    }

    const expense = await prisma.expense.update({
      where: { id },
      data,
      include: expenseInclude,
    })

    return toExpense(expense)
  },

  async delete(id: string, tenantId: string, openSessionId: string): Promise<void> {
    const existingExpense = await prisma.expense.findFirst({
      where: { id, tenantId },
      select: { id: true, sessionId: true },
    })

    if (!existingExpense) {
      throw new Error('Expense not found')
    }

    if (existingExpense.sessionId !== openSessionId) {
      throw new AppError(
        'EXPENSE_SESSION_MISMATCH',
        'This expense belongs to a different/closed session and cannot be changed.',
        409
      )
    }

    await prisma.expense.delete({
      where: { id },
    })
  },
}
