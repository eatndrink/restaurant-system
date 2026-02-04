import type { Table, TableWithOrder, TableStatus } from '@/lib/shared/types/table.types'

import { prisma } from '@/lib/server/prisma'

export const tableService = {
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

  getById: async (id: string, tenantId: string): Promise<TableWithOrder | null> => {
    const table = await prisma.table.findFirst({
      where: { id, tenantId },
      select: {
        id: true,
        number: true,
        name: true,
        capacity: true,
        status: true,
        currentOrderId: true,
        currentOrder: {
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            status: true,
            total: true,
            createdAt: true,
            items: {
              select: { id: true }
            }
          }
        }
      }
    })

    if (!table) return null

    return {
      id: table.id,
      number: table.number,
      name: table.name,
      capacity: table.capacity,
      status: table.status,
      currentOrderId: table.currentOrderId,
      currentOrder: table.currentOrder ? {
        id: table.currentOrder.id,
        orderNumber: table.currentOrder.orderNumber,
        customerName: table.currentOrder.customerName,
        itemCount: table.currentOrder.items.length,
        total: table.currentOrder.total,
        status: table.currentOrder.status,
        createdAt: table.currentOrder.createdAt.toISOString()
      } : null
    }
  },

  updateStatus: async (id: string, tenantId: string, status: TableStatus): Promise<Table> => {
    const table = await prisma.table.update({
      where: { id, tenantId },
      data: { status },
      select: {
        id: true,
        number: true,
        name: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      }
    })

    return table
  }
}
