import type {
  Table,
  TableWithOrder,
  TableStatus,
  CreateTableRequest,
  UpdateTableRequest,
} from "@/lib/shared/types";

import { prisma } from "@/lib/server/prisma";
import { getVisibleOrderNumber } from "@/lib/server/utils/order-number";

export const tableService = {
  getAll: async (tenantId: string): Promise<Table[]> => {
    const tables = await prisma.table.findMany({
      where: { tenantId },
      select: {
        id: true,
        number: true,
        name: true,
        hotkey: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      },
      orderBy: {
        number: "asc",
      },
    });

    return tables;
  },

  getById: async (
    id: string,
    tenantId: string,
  ): Promise<TableWithOrder | null> => {
    const table = await prisma.table.findFirst({
      where: { id, tenantId },
      select: {
        id: true,
        number: true,
        name: true,
        hotkey: true,
        capacity: true,
        status: true,
        currentOrderId: true,
        currentOrder: {
          select: {
            id: true,
            orderNumber: true,
            displayOrderNumber: true,
            customerName: true,
            status: true,
            total: true,
            createdAt: true,
            items: {
              select: { id: true },
            },
          },
        },
      },
    });

    if (!table) return null;

    return {
      id: table.id,
      number: table.number,
      name: table.name,
      hotkey: table.hotkey,
      capacity: table.capacity,
      status: table.status,
      currentOrderId: table.currentOrderId,
      currentOrder: table.currentOrder
        ? {
            id: table.currentOrder.id,
            orderNumber:
              getVisibleOrderNumber(table.currentOrder) ??
              table.currentOrder.orderNumber,
            customerName: table.currentOrder.customerName,
            itemCount: table.currentOrder.items.length,
            total: table.currentOrder.total,
            status: table.currentOrder.status,
            createdAt: table.currentOrder.createdAt.toISOString(),
          }
        : null,
    };
  },

  updateStatus: async (
    id: string,
    tenantId: string,
    status: TableStatus,
  ): Promise<Table> => {
    const table = await prisma.table.update({
      where: { id, tenantId },
      data: {
        status,
        ...(status !== "OCCUPIED" && { currentOrderId: null }),
      },
      select: {
        id: true,
        number: true,
        name: true,
        hotkey: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      },
    });

    return table;
  },

  create: async (
    data: CreateTableRequest,
    tenantId: string,
  ): Promise<Table> => {
    const table = await prisma.table.create({
      data: {
        ...data,
        tenantId,
        status: "AVAILABLE",
      },
      select: {
        id: true,
        number: true,
        name: true,
        hotkey: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      },
    });

    return table;
  },

  update: async (
    id: string,
    data: UpdateTableRequest,
    tenantId: string,
  ): Promise<Table> => {
    const table = await prisma.table.update({
      where: { id, tenantId },
      data,
      select: {
        id: true,
        number: true,
        name: true,
        hotkey: true,
        capacity: true,
        status: true,
        currentOrderId: true,
      },
    });

    return table;
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.table.deleteMany({
      where: { id, tenantId },
    });
  },
};
