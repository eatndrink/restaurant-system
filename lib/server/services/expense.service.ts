import type { Expense } from '@/lib/shared/types'
import type {
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseQueryInput,
} from '@/lib/server/validations/expense.schema'
import type { TokenTenantSettings } from '@/lib/shared/types'

import { prisma } from '@/lib/server/prisma'
import { getBusinessDateStr } from '@/lib/server/utils/timezone'

function toExpense(row: any): Expense {
  return {
    id: row.id,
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

export const expenseService = {
  async getAll(
    params: ExpenseQueryInput,
    tenantId: string,
  ) {
    const { page = 1, limit = 10, categoryId, paymentMethod, startDate, endDate } = params

    const where: any = { tenantId }

    if (categoryId) where.categoryId = categoryId
    if (paymentMethod) where.paymentMethod = paymentMethod

    // Expense.date is @db.Date (PostgreSQL DATE) — query with plain date values, not timestamps
    if (startDate || endDate) {
      where.date = {}
      if (startDate) {
        where.date.gte = new Date(startDate + 'T00:00:00.000Z')
      }
      if (endDate) {
        where.date.lte = new Date(endDate + 'T00:00:00.000Z')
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
    tenantSettings?: TokenTenantSettings | null
  ): Promise<Expense> {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'
    const todayStr = getBusinessDateStr(timezone)

    const expense = await prisma.expense.create({
      data: {
        tenantId,
        categoryId: data.categoryId,
        amount: data.amount,
        description: data.description,
        paymentMethod: data.paymentMethod,
        date: new Date(todayStr + 'T00:00:00.000Z'),
        createdById: userId,
      },
      include: expenseInclude,
    })
    return toExpense(expense)
  },

  async update(
    id: string,
    data: UpdateExpenseInput,
    tenantId: string
  ): Promise<Expense> {
    const updateData: any = { ...data }
    if (data.date) {
      updateData.date = new Date(data.date + 'T00:00:00.000Z')
    }

    const expense = await prisma.expense.update({
      where: { id, tenantId },
      data: updateData,
      include: expenseInclude,
    })
    return toExpense(expense)
  },

  async delete(id: string, tenantId: string): Promise<void> {
    await prisma.expense.delete({
      where: { id, tenantId },
    })
  },
}
