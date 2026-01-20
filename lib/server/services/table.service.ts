import type { Table } from '@/lib/shared/types/table.types'

import { prisma } from '@/lib/server/prisma'

export const tableService = {
  /**
   * Get all tables for a tenant
   */
  getAll: async (tenantId: string): Promise<Table[]> => {
    const tables = await prisma.table.findMany({
      where: { tenantId },
      select: {
        id: true,
        number: true,
        name: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      },
      orderBy: {
        number: 'asc',
      },
    })

    return tables
  },
}
