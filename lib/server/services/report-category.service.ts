import type { ReportCategory } from '@/lib/shared/types'
import type { CreateReportCategoryInput, UpdateReportCategoryInput } from '@/lib/server/validations/report-category.schema'

import { prisma } from '@/lib/server/prisma'

function toReportCategory(row: any): ReportCategory {
  return {
    id: row.id,
    name: row.name,
    isActive: row.isActive,
  }
}

export const reportCategoryService = {
  async getAll(tenantId: string): Promise<ReportCategory[]> {
    const categories = await prisma.reportCategory.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    })
    return categories.map(toReportCategory)
  },

  async create(data: CreateReportCategoryInput, tenantId: string): Promise<ReportCategory> {
    const category = await prisma.reportCategory.create({
      data: { ...data, tenantId },
    })
    return toReportCategory(category)
  },

  async update(id: string, data: UpdateReportCategoryInput, tenantId: string): Promise<ReportCategory> {
    const category = await prisma.reportCategory.update({
      where: { id, tenantId },
      data,
    })
    return toReportCategory(category)
  },

  async delete(id: string, tenantId: string): Promise<void> {
    await prisma.reportCategory.delete({
      where: { id, tenantId },
    })
  },
}
