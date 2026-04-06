import type { InventoryLogItem, InventoryLogsResponse, DailyInventoryReport, DailyInventoryItem } from '@/lib/shared/types'
import type { InventoryLogsQueryInput, DailyReportQueryInput } from '@/lib/server/validations/inventory-log.schema'

import { prisma } from '@/lib/server/prisma'
import { AppError } from '@/lib/server/errors/app-error'
import { getVisibleOrderNumber } from '@/lib/server/utils/order-number'
import { getBusinessDateStr, getBusinessDayRange, getDateStrInTimezone } from '@/lib/server/utils/timezone'

const INCLUDE_LEGACY_NULL_SESSION_DATA = true

type StockAggregate = {
  intake: number
  usage: number
  waste: number
  adjustments: number
}

function toInventoryLogItem(log: any): InventoryLogItem {
  const order = log.order
  const consumedBy: string[] = order?.items?.map((item: any) => {
    const name = item.productName ?? 'Unknown'
    const variant = item.variantName
    return variant && variant !== 'Default' ? `${name} (${variant})` : name
  }) ?? []

  return {
    id: log.id,
    ingredientId: log.ingredientId,
    ingredientName: log.ingredient.name,
    type: log.type,
    quantity: log.quantity,
    previousStock: log.previousStock,
    newStock: log.newStock,
    sessionId: log.sessionId,
    orderId: log.orderId,
    orderNumber: getVisibleOrderNumber(order),
    consumedBy,
    notes: log.notes,
    performedBy: {
      id: log.performedBy.id,
      name: log.performedBy.name,
    },
    createdAt: log.createdAt.toISOString(),
  }
}

function emptyAggregate(): StockAggregate {
  return { intake: 0, usage: 0, waste: 0, adjustments: 0 }
}

function aggregateLogs(logs: Array<{ ingredientId: string; type: string; quantity: number }>): Map<string, StockAggregate> {
  const aggregates = new Map<string, StockAggregate>()

  for (const log of logs) {
    const bucket = aggregates.get(log.ingredientId) || emptyAggregate()

    switch (log.type) {
      case 'RESTOCK':
        bucket.intake += log.quantity
        break
      case 'USAGE':
        bucket.usage += Math.abs(log.quantity)
        break
      case 'WASTE':
        bucket.waste += Math.abs(log.quantity)
        break
      case 'ADJUSTMENT':
        bucket.adjustments += log.quantity
        break
    }

    aggregates.set(log.ingredientId, bucket)
  }

  return aggregates
}

function aggregateLogsBySession(
  logs: Array<{ sessionId: string | null; ingredientId: string; type: string; quantity: number }>
): Map<string, StockAggregate> {
  const aggregates = new Map<string, StockAggregate>()

  for (const log of logs) {
    if (!log.sessionId) {
      continue
    }

    const key = `${log.sessionId}:${log.ingredientId}`
    const bucket = aggregates.get(key) || emptyAggregate()

    switch (log.type) {
      case 'RESTOCK':
        bucket.intake += log.quantity
        break
      case 'USAGE':
        bucket.usage += Math.abs(log.quantity)
        break
      case 'WASTE':
        bucket.waste += Math.abs(log.quantity)
        break
      case 'ADJUSTMENT':
        bucket.adjustments += log.quantity
        break
    }

    aggregates.set(key, bucket)
  }

  return aggregates
}

function toBusinessDateAsDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`)
}

async function getSessionsForBusinessDate(tenantId: string, date: string, timezone: string) {
  const { start, end } = getBusinessDayRange(date, timezone)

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
      status: true,
      openedAt: true,
      closedAt: true,
      closedById: true,
    },
    orderBy: { openedAt: 'asc' },
  })
}

async function buildLegacyDateReport(date: string, tenantId: string, timezone: string): Promise<DailyInventoryReport> {
  const { start, end } = getBusinessDayRange(date, timezone)
  const businessDate = toBusinessDateAsDate(date)

  const [ingredients, dailyRecords, logs] = await Promise.all([
    prisma.ingredient.findMany({
      where: { tenantId, isActive: true },
      select: { id: true, name: true, usageUnit: true, currentStock: true, reportCategoryId: true, reportCategory: { select: { name: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.dailyInventory.findMany({
      where: { tenantId, businessDate, sessionId: null },
    }),
    prisma.inventoryLog.findMany({
      where: {
        tenantId,
        sessionId: null,
        createdAt: { gte: start, lte: end },
      },
      select: { ingredientId: true, type: true, quantity: true },
    }),
  ])

  const dailyMap = new Map(dailyRecords.map((record) => [record.ingredientId, record]))
  const aggregates = aggregateLogs(logs)

  const items: DailyInventoryItem[] = ingredients.map((ingredient) => {
    const daily = dailyMap.get(ingredient.id)
    const agg = aggregates.get(ingredient.id) || emptyAggregate()

    const openingStock =
      daily?.openingStock ??
      ingredient.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments

    const closingStock = daily?.closingStock ?? ingredient.currentStock

    return {
      ingredientId: ingredient.id,
      ingredientName: ingredient.name,
      usageUnit: ingredient.usageUnit,
      reportCategoryId: ingredient.reportCategoryId ?? null,
      reportCategoryName: (ingredient as any).reportCategory?.name ?? null,
      openingStock: Math.max(0, openingStock),
      totalIntake: agg.intake,
      totalUsage: agg.usage,
      totalWaste: agg.waste,
      adjustments: agg.adjustments,
      closingStock,
    }
  })

  const closedRecords = dailyRecords.filter((record) => record.closedAt !== null)
  const latestClosedRecord = closedRecords.sort((a, b) => {
    if (!a.closedAt || !b.closedAt) {
      return 0
    }
    return b.closedAt.getTime() - a.closedAt.getTime()
  })[0]

  return {
    businessDate: date,
    sessionId: null,
    sessionCount: 0,
    items,
    isClosed: closedRecords.length > 0,
    closedAt: latestClosedRecord?.closedAt?.toISOString() ?? null,
    closedBy: latestClosedRecord?.closedById ?? null,
  }
}

export const inventoryLogService = {
  async getLogs(params: InventoryLogsQueryInput, tenantId: string, timezone: string): Promise<InventoryLogsResponse> {
    const date = params.date || getBusinessDateStr(timezone)
    const { start, end } = getBusinessDayRange(date, timezone)

    const where: any = {
      tenantId,
    }

    if (params.type) {
      where.type = params.type
    }

    if (params.ingredientId) {
      where.ingredientId = params.ingredientId
    }

    if (params.sessionId) {
      where.sessionId = params.sessionId
    } else {
      const sessionsForDate = await getSessionsForBusinessDate(tenantId, date, timezone)

      if (sessionsForDate.length > 0) {
        const sessionIds = sessionsForDate.map((session) => session.id)

        where.OR = [{ sessionId: { in: sessionIds } }]

        if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
          where.OR.push({
            sessionId: null,
            createdAt: { gte: start, lte: end },
          })
        }
      } else {
        where.createdAt = { gte: start, lte: end }
      }
    }

    const logs = await prisma.inventoryLog.findMany({
      where,
      include: {
        ingredient: { select: { name: true } },
        performedBy: { select: { id: true, name: true } },
        order: {
          select: {
            orderNumber: true,
            displayOrderNumber: true,
            items: {
              select: {
                productName: true,
                variantName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return {
      logs: logs.map(toInventoryLogItem),
      total: logs.length,
    }
  },

  async getDailyReport(params: DailyReportQueryInput, tenantId: string, timezone: string): Promise<DailyInventoryReport> {
    if (params.sessionId) {
      const session = await prisma.businessSession.findFirst({
        where: { id: params.sessionId, tenantId },
        select: {
          id: true,
          status: true,
          openedAt: true,
          closedAt: true,
          closedById: true,
        },
      })

      if (!session) {
        throw new AppError('SESSION_NOT_FOUND', 'Session not found.', 404)
      }

      const [ingredients, logs, dailyRecords] = await Promise.all([
        prisma.ingredient.findMany({
          where: { tenantId, isActive: true },
          select: { id: true, name: true, usageUnit: true, currentStock: true, reportCategoryId: true, reportCategory: { select: { name: true } } },
          orderBy: { name: 'asc' },
        }),
        prisma.inventoryLog.findMany({
          where: { tenantId, sessionId: session.id },
          select: { ingredientId: true, type: true, quantity: true },
        }),
        prisma.dailyInventory.findMany({
          where: { tenantId, sessionId: session.id },
        }),
      ])

      const aggregateByIngredient = aggregateLogs(logs)
      const dailyByIngredient = new Map(dailyRecords.map((record) => [record.ingredientId, record]))

      const items: DailyInventoryItem[] = ingredients.map((ingredient) => {
        const daily = dailyByIngredient.get(ingredient.id)
        const agg = aggregateByIngredient.get(ingredient.id) || emptyAggregate()

        const openingStock =
          daily?.openingStock ??
          ingredient.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments

        const closingStock = daily?.closingStock ?? ingredient.currentStock

        return {
          ingredientId: ingredient.id,
          ingredientName: ingredient.name,
          usageUnit: ingredient.usageUnit,
          reportCategoryId: ingredient.reportCategoryId ?? null,
          reportCategoryName: (ingredient as any).reportCategory?.name ?? null,
          openingStock: Math.max(0, openingStock),
          totalIntake: daily?.totalIntake ?? agg.intake,
          totalUsage: daily?.totalUsage ?? agg.usage,
          totalWaste: daily?.totalWaste ?? agg.waste,
          adjustments: daily?.adjustments ?? agg.adjustments,
          closingStock,
        }
      })

      return {
        businessDate: getDateStrInTimezone(session.openedAt, timezone),
        sessionId: session.id,
        sessionCount: 1,
        items,
        isClosed: session.status === 'CLOSED',
        closedAt: session.closedAt?.toISOString() ?? null,
        closedBy: session.closedById ?? null,
      }
    }

    const date = params.date || getBusinessDateStr(timezone)
    const sessionsForDate = await getSessionsForBusinessDate(tenantId, date, timezone)

    if (sessionsForDate.length === 0) {
      return buildLegacyDateReport(date, tenantId, timezone)
    }

    const sessionIds = sessionsForDate.map((session) => session.id)

    const [ingredients, logs, dailyRecords] = await Promise.all([
      prisma.ingredient.findMany({
        where: { tenantId, isActive: true },
        select: { id: true, name: true, usageUnit: true, currentStock: true, reportCategoryId: true, reportCategory: { select: { name: true } } },
        orderBy: { name: 'asc' },
      }),
      prisma.inventoryLog.findMany({
        where: { tenantId, sessionId: { in: sessionIds } },
        select: { sessionId: true, ingredientId: true, type: true, quantity: true },
      }),
      prisma.dailyInventory.findMany({
        where: { tenantId, sessionId: { in: sessionIds } },
      }),
    ])

    const logMapBySessionIngredient = aggregateLogsBySession(logs)
    const dailyBySessionIngredient = new Map(
      dailyRecords.map((record) => [`${record.sessionId}:${record.ingredientId}`, record])
    )

    const items: DailyInventoryItem[] = ingredients.map((ingredient) => {
      const perSessionValues = sessionsForDate.map((session) => {
        const key = `${session.id}:${ingredient.id}`
        const daily = dailyBySessionIngredient.get(key)
        const agg = logMapBySessionIngredient.get(key) || emptyAggregate()

        const openingStock =
          daily?.openingStock ??
          ingredient.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments

        const closingStock = daily?.closingStock ?? ingredient.currentStock

        return {
          openingStock: Math.max(0, openingStock),
          totalIntake: daily?.totalIntake ?? agg.intake,
          totalUsage: daily?.totalUsage ?? agg.usage,
          totalWaste: daily?.totalWaste ?? agg.waste,
          adjustments: daily?.adjustments ?? agg.adjustments,
          closingStock,
        }
      })

      if (perSessionValues.length === 0) {
        return {
          ingredientId: ingredient.id,
          ingredientName: ingredient.name,
          usageUnit: ingredient.usageUnit,
          reportCategoryId: ingredient.reportCategoryId ?? null,
          reportCategoryName: (ingredient as any).reportCategory?.name ?? null,
          openingStock: ingredient.currentStock,
          totalIntake: 0,
          totalUsage: 0,
          totalWaste: 0,
          adjustments: 0,
          closingStock: ingredient.currentStock,
        }
      }

      return {
        ingredientId: ingredient.id,
        ingredientName: ingredient.name,
        usageUnit: ingredient.usageUnit,
        reportCategoryId: ingredient.reportCategoryId ?? null,
        reportCategoryName: (ingredient as any).reportCategory?.name ?? null,
        openingStock: perSessionValues[0].openingStock,
        totalIntake: perSessionValues.reduce((sum, value) => sum + value.totalIntake, 0),
        totalUsage: perSessionValues.reduce((sum, value) => sum + value.totalUsage, 0),
        totalWaste: perSessionValues.reduce((sum, value) => sum + value.totalWaste, 0),
        adjustments: perSessionValues.reduce((sum, value) => sum + value.adjustments, 0),
        closingStock: perSessionValues[perSessionValues.length - 1].closingStock,
      }
    })

    const allClosed = sessionsForDate.every((session) => session.status === 'CLOSED')
    const latestSession = sessionsForDate[sessionsForDate.length - 1]

    return {
      businessDate: date,
      sessionId: null,
      sessionCount: sessionsForDate.length,
      items,
      isClosed: allClosed,
      closedAt: allClosed ? latestSession.closedAt?.toISOString() ?? null : null,
      closedBy: allClosed ? latestSession.closedById ?? null : null,
    }
  },
}
