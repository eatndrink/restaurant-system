import type { ExpenseCategory } from '@/lib/shared/types'
import type { CreateExpenseCategoryInput, UpdateExpenseCategoryInput } from '@/lib/server/validations/expense.schema'

import { prisma } from '@/lib/server/prisma'

function toExpenseCategory(row: any): ExpenseCategory {
  return {
    id: row.id,
    name: row.name,
    isDefault: row.isDefault,
    isActive: row.isActive,
  }
}

export const expenseCategoryService = {
  async getAll(tenantId: string): Promise<ExpenseCategory[]> {
    const categories = await prisma.expenseCategory.findMany({
      where: { tenantId },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    })
    return categories.map(toExpenseCategory)
  },

  async create(data: CreateExpenseCategoryInput, tenantId: string): Promise<ExpenseCategory> {
    const category = await prisma.expenseCategory.create({
      data: { ...data, tenantId },
    })
    return toExpenseCategory(category)
  },

  async update(id: string, data: UpdateExpenseCategoryInput, tenantId: string): Promise<ExpenseCategory> {
    const category = await prisma.expenseCategory.update({
      where: { id, tenantId },
      data,
    })
    return toExpenseCategory(category)
  },

  async delete(id: string, tenantId: string): Promise<void> {
    const category = await prisma.expenseCategory.findFirst({
      where: { id, tenantId },
      select: { isDefault: true },
    })

    if (category?.isDefault) {
      throw new Error('Cannot delete a default category')
    }

    await prisma.expenseCategory.delete({
      where: { id, tenantId },
    })
  },
}
