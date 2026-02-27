import type { InventoryLogItem, InventoryLogsResponse, DailyInventoryReport, DailyInventoryItem, CloseDayResponse } from '@/lib/shared/types'
import type { InventoryLogsQueryInput, DailyReportQueryInput, CloseDayInput } from '@/lib/server/validations/inventory-log.schema'

import { prisma } from '@/lib/server/prisma'

function toInventoryLogItem(log: any): InventoryLogItem {
  return {
    id: log.id,
    ingredientId: log.ingredientId,
    ingredientName: log.ingredient.name,
    type: log.type,
    quantity: log.quantity,
    previousStock: log.previousStock,
    newStock: log.newStock,
    orderId: log.orderId,
    notes: log.notes,
    performedBy: {
      id: log.performedBy.id,
      name: log.performedBy.name,
    },
    createdAt: log.createdAt.toISOString(),
  }
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

function getDateRange(dateStr: string): { start: Date; end: Date } {
  const start = new Date(`${dateStr}T00:00:00.000Z`)
  const end = new Date(`${dateStr}T23:59:59.999Z`)
  return { start, end }
}

export const inventoryLogService = {
  getLogs: async (params: InventoryLogsQueryInput, tenantId: string): Promise<InventoryLogsResponse> => {
    const date = params.date || getTodayDate()
    const { start, end } = getDateRange(date)

    const where: any = {
      tenantId,
      createdAt: { gte: start, lte: end },
    }

    if (params.type) {
      where.type = params.type
    }

    if (params.ingredientId) {
      where.ingredientId = params.ingredientId
    }

    const logs = await prisma.inventoryLog.findMany({
      where,
      include: {
        ingredient: { select: { name: true } },
        performedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return {
      logs: logs.map(toInventoryLogItem),
      total: logs.length,
    }
  },

  getDailyReport: async (params: DailyReportQueryInput, tenantId: string): Promise<DailyInventoryReport> => {
    const date = params.date || getTodayDate()
    const businessDate = new Date(`${date}T00:00:00.000Z`)
    const { start, end } = getDateRange(date)

    const ingredients = await prisma.ingredient.findMany({
      where: { tenantId, isActive: true },
      select: { id: true, name: true, usageUnit: true, currentStock: true },
      orderBy: { name: 'asc' },
    })

    const dailyRecords = await prisma.dailyInventory.findMany({
      where: { tenantId, businessDate },
    })

    const dailyMap = new Map(dailyRecords.map(r => [r.ingredientId, r]))

    const logs = await prisma.inventoryLog.findMany({
      where: { tenantId, createdAt: { gte: start, lte: end } },
      select: { ingredientId: true, type: true, quantity: true },
    })

    const logAggregates = new Map<string, { intake: number; usage: number; waste: number; adjustments: number }>()

    for (const log of logs) {
      const agg = logAggregates.get(log.ingredientId) || { intake: 0, usage: 0, waste: 0, adjustments: 0 }

      switch (log.type) {
        case 'RESTOCK':
          agg.intake += log.quantity
          break
        case 'USAGE':
          agg.usage += Math.abs(log.quantity)
          break
        case 'WASTE':
          agg.waste += Math.abs(log.quantity)
          break
        case 'ADJUSTMENT':
          agg.adjustments += log.quantity
          break
      }

      logAggregates.set(log.ingredientId, agg)
    }

    const isClosed = dailyRecords.some(r => r.closedAt !== null)
    const closedRecord = dailyRecords.find(r => r.closedAt !== null)

    const items: DailyInventoryItem[] = ingredients.map(ing => {
      const daily = dailyMap.get(ing.id)
      const agg = logAggregates.get(ing.id) || { intake: 0, usage: 0, waste: 0, adjustments: 0 }

      const openingStock = daily?.openingStock ?? (ing.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments)
      const closingStock = daily?.closingStock ?? ing.currentStock

      return {
        ingredientId: ing.id,
        ingredientName: ing.name,
        usageUnit: ing.usageUnit,
        openingStock: Math.max(0, openingStock),
        totalIntake: agg.intake,
        totalUsage: agg.usage,
        totalWaste: agg.waste,
        adjustments: agg.adjustments,
        closingStock,
      }
    })

    return {
      businessDate: date,
      items,
      isClosed,
      closedAt: closedRecord?.closedAt?.toISOString() ?? null,
      closedBy: closedRecord?.closedById ?? null,
    }
  },

  closeDay: async (data: CloseDayInput, userId: string, tenantId: string): Promise<CloseDayResponse> => {
    const businessDate = new Date(`${data.businessDate}T00:00:00.000Z`)
    const { start, end } = getDateRange(data.businessDate)

    const existingClosed = await prisma.dailyInventory.findFirst({
      where: { tenantId, businessDate, closedAt: { not: null } },
    })

    if (existingClosed) {
      throw new Error('This business day has already been closed')
    }

    const ingredients = await prisma.ingredient.findMany({
      where: { tenantId, isActive: true },
      select: { id: true, currentStock: true },
    })

    const logs = await prisma.inventoryLog.findMany({
      where: { tenantId, createdAt: { gte: start, lte: end } },
      select: { ingredientId: true, type: true, quantity: true },
    })

    const logAggregates = new Map<string, { intake: number; usage: number; waste: number; adjustments: number }>()

    for (const log of logs) {
      const agg = logAggregates.get(log.ingredientId) || { intake: 0, usage: 0, waste: 0, adjustments: 0 }

      switch (log.type) {
        case 'RESTOCK':
          agg.intake += log.quantity
          break
        case 'USAGE':
          agg.usage += Math.abs(log.quantity)
          break
        case 'WASTE':
          agg.waste += Math.abs(log.quantity)
          break
        case 'ADJUSTMENT':
          agg.adjustments += log.quantity
          break
      }

      logAggregates.set(log.ingredientId, agg)
    }

    const closedAt = new Date()

    await prisma.$transaction(async (tx) => {
      for (const ing of ingredients) {
        const agg = logAggregates.get(ing.id) || { intake: 0, usage: 0, waste: 0, adjustments: 0 }
        const openingStock = Math.max(0, ing.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments)

        await tx.dailyInventory.upsert({
          where: {
            tenantId_ingredientId_businessDate: {
              tenantId,
              ingredientId: ing.id,
              businessDate,
            },
          },
          create: {
            tenantId,
            ingredientId: ing.id,
            businessDate,
            openingStock,
            totalIntake: agg.intake,
            totalUsage: agg.usage,
            totalWaste: agg.waste,
            adjustments: agg.adjustments,
            closingStock: ing.currentStock,
            closedAt,
            closedById: userId,
          },
          update: {
            totalIntake: agg.intake,
            totalUsage: agg.usage,
            totalWaste: agg.waste,
            adjustments: agg.adjustments,
            closingStock: ing.currentStock,
            closedAt,
            closedById: userId,
          },
        })
      }
    })

    return {
      businessDate: data.businessDate,
      closedAt: closedAt.toISOString(),
      itemCount: ingredients.length,
    }
  },
}
