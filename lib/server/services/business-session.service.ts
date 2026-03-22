import type {
  BusinessSessionSummary,
  CloseSessionResponse,
  BusinessSessionListItem,
  BusinessSessionListQuery,
  SessionCloseGuard,
  SessionCloseOrderBlocker,
} from '@/lib/shared/types'
import type { Prisma } from '@prisma/client'

import { prisma } from '@/lib/server/prisma'
import { AppError } from '@/lib/server/errors/app-error'
import { getVisibleOrderNumber } from '@/lib/server/utils/order-number'
import { getDateStrInTimezone, getBusinessDayRange } from '@/lib/server/utils/timezone'

const sessionSelect = {
  id: true,
  status: true,
  openingCash: true,
  openedAt: true,
  openedById: true,
  closedAt: true,
  closedById: true,
  createdAt: true,
  updatedAt: true,
  openedBy: {
    select: {
      id: true,
      name: true,
    },
  },
  closedBy: {
    select: {
      id: true,
      name: true,
    },
  },
}

function toBusinessSessionSummary(session: any): BusinessSessionSummary {
  return {
    id: session.id,
    status: session.status,
    openingCash: session.openingCash ?? 0,
    openedAt: session.openedAt.toISOString(),
    openedById: session.openedById,
    openedByName: session.openedBy?.name ?? null,
    closedAt: session.closedAt?.toISOString() ?? null,
    closedById: session.closedById ?? null,
    closedByName: session.closedBy?.name ?? null,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
  }
}

function toBusinessSessionListItem(session: any, timezone: string): BusinessSessionListItem {
  return {
    id: session.id,
    status: session.status,
    openedAt: session.openedAt.toISOString(),
    closedAt: session.closedAt?.toISOString() ?? null,
    openedByName: session.openedBy?.name ?? null,
    businessDate: getDateStrInTimezone(session.openedAt, timezone),
  }
}

function normalizeDateInput(dateStr: string, timezone: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr
  }

  const parsed = new Date(dateStr)
  if (isNaN(parsed.getTime())) {
    throw new AppError('INVALID_DATE_RANGE', 'Invalid date supplied.', 400)
  }

  return getDateStrInTimezone(parsed, timezone)
}

const unresolvedOrderClauses: Prisma.OrderWhereInput[] = [
  {
    NOT: {
      status: 'CANCELLED',
    },
  },
  {
    OR: [
      { status: { not: 'COMPLETED' } },
      { paymentStatus: { not: 'PAID' } },
    ],
  },
]

const closeGuardOrderSelect = {
  id: true,
  orderNumber: true,
  displayOrderNumber: true,
  tableNumber: true,
  status: true,
  paymentStatus: true,
  total: true,
  session: {
    select: {
      openedAt: true,
    },
  },
} as const

type DbClient = Prisma.TransactionClient | typeof prisma

function toCloseOrderBlocker(
  order: Prisma.OrderGetPayload<{ select: typeof closeGuardOrderSelect }>,
  timezone: string
): SessionCloseOrderBlocker {
  return {
    id: order.id,
    orderNumber: getVisibleOrderNumber(order) ?? order.orderNumber,
    tableNumber: order.tableNumber ?? null,
    status: order.status,
    paymentStatus: order.paymentStatus,
    total: order.total,
    businessDate: order.session?.openedAt
      ? getDateStrInTimezone(order.session.openedAt, timezone)
      : null,
  }
}

async function buildSessionCloseGuard(
  db: DbClient,
  tenantId: string,
  sessionId: string,
  openingCash: number,
  timezone: string
): Promise<SessionCloseGuard> {
  const [currentSessionOrders, blockingTables, cashOrders, cashExpenses] = await Promise.all([
    db.order.findMany({
      where: {
        tenantId,
        sessionId,
        AND: unresolvedOrderClauses,
      },
      select: closeGuardOrderSelect,
      orderBy: {
        createdAt: 'asc',
      },
    }),
    db.table.findMany({
      where: {
        tenantId,
        OR: [
          { status: 'OCCUPIED' },
          {
            currentOrderId: {
              not: null,
            },
          },
        ],
      },
      select: {
        id: true,
        number: true,
        status: true,
        currentOrderId: true,
        currentOrder: {
          select: {
            orderNumber: true,
            displayOrderNumber: true,
          },
        },
      },
      orderBy: {
        number: 'asc',
      },
    }),
    db.order.aggregate({
      where: {
        tenantId,
        sessionId,
        paymentStatus: 'PAID',
        paymentMethod: 'CASH',
      },
      _sum: { total: true },
    }),
    db.expense.aggregate({
      where: {
        tenantId,
        sessionId,
        paymentMethod: 'CASH',
      },
      _sum: { amount: true },
    }),
  ])

  const blockingOrders = currentSessionOrders.map((order) => toCloseOrderBlocker(order, timezone))
  const cashIn = cashOrders._sum.total ?? 0
  const cashOut = cashExpenses._sum.amount ?? 0

  return {
    canClose: blockingOrders.length === 0 && blockingTables.length === 0,
    sessionId,
    currentSessionOrderCount: currentSessionOrders.length,
    occupiedTableCount: blockingTables.length,
    blockingOrders,
    blockingTables: blockingTables.map((table) => ({
      id: table.id,
      number: table.number,
      status: table.status,
      currentOrderId: table.currentOrderId,
      currentOrderNumber: getVisibleOrderNumber(table.currentOrder) ?? null,
    })),
    cashSummary: {
      openingCash,
      cashIn,
      cashOut,
      cashInHand: openingCash + cashIn - cashOut,
    },
  }
}

export const businessSessionService = {
  async getOpenSessionForMiddleware(tenantId: string) {
    return prisma.businessSession.findFirst({
      where: { tenantId, status: 'OPEN' },
      select: { id: true, status: true },
      orderBy: { openedAt: 'desc' },
    })
  },

  async getCurrentOpenSession(tenantId: string): Promise<BusinessSessionSummary | null> {
    const session = await prisma.businessSession.findFirst({
      where: { tenantId, status: 'OPEN' },
      select: sessionSelect,
      orderBy: { openedAt: 'desc' },
    })

    return session ? toBusinessSessionSummary(session) : null
  },

  async getClosePreview(tenantId: string, timezone: string): Promise<SessionCloseGuard> {
    const openSession = await prisma.businessSession.findFirst({
      where: { tenantId, status: 'OPEN' },
      select: { id: true, openingCash: true },
      orderBy: { openedAt: 'desc' },
    })

    if (!openSession) {
      throw new AppError('NO_OPEN_SESSION_TO_CLOSE', 'There is no open session to close.', 409)
    }

    return buildSessionCloseGuard(prisma, tenantId, openSession.id, openSession.openingCash ?? 0, timezone)
  },

  async listSessions(
    tenantId: string,
    query: BusinessSessionListQuery,
    timezone: string
  ): Promise<BusinessSessionListItem[]> {
    const where: any = { tenantId }
    const rawStart = query.date || query.startDate || query.endDate
    const rawEnd = query.date || query.endDate || query.startDate

    if (query.status) {
      where.status = query.status
    }

    if (rawStart && rawEnd) {
      const startDate = normalizeDateInput(rawStart, timezone)
      const endDate = normalizeDateInput(rawEnd, timezone)
      const startBoundary = getBusinessDayRange(startDate, timezone).start
      const endBoundary = getBusinessDayRange(endDate, timezone).end

      where.openedAt = {
        gte: startBoundary,
        lte: endBoundary,
      }
    }

    const sessions = await prisma.businessSession.findMany({
      where,
      select: {
        id: true,
        status: true,
        openedAt: true,
        closedAt: true,
        openedBy: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { openedAt: 'desc' },
    })

    return sessions.map((session) => toBusinessSessionListItem(session, timezone))
  },

  async openSession(tenantId: string, userId: string, openingCash: number): Promise<BusinessSessionSummary> {
    const existingOpen = await prisma.businessSession.findFirst({
      where: { tenantId, status: 'OPEN' },
      select: { id: true },
    })

    if (existingOpen) {
      throw new AppError('SESSION_ALREADY_OPEN', 'There is already an open session.', 409)
    }

    let session
    try {
      session = await prisma.businessSession.create({
        data: {
          tenantId,
          status: 'OPEN',
          openingCash,
          openedAt: new Date(),
          openedById: userId,
        },
        select: sessionSelect,
      })
    } catch (error: any) {
      if (error?.code === 'P2002') {
        throw new AppError('SESSION_ALREADY_OPEN', 'There is already an open session.', 409)
      }
      throw error
    }

    return toBusinessSessionSummary(session)
  },

  async closeCurrentSession(tenantId: string, userId: string, timezone: string): Promise<CloseSessionResponse> {
    const result = await prisma.$transaction(async (tx) => {
      const openSession = await tx.businessSession.findFirst({
        where: { tenantId, status: 'OPEN' },
        select: { id: true, openedAt: true },
        orderBy: { openedAt: 'desc' },
      })

      if (!openSession) {
        throw new AppError('NO_OPEN_SESSION_TO_CLOSE', 'There is no open session to close.', 409)
      }

      const closeGuard = await buildSessionCloseGuard(tx, tenantId, openSession.id, 0, timezone)

      if (!closeGuard.canClose) {
        throw new AppError(
          'SESSION_CLOSE_BLOCKED',
          'Complete all active orders and clear occupied tables before closing the session.',
          409
        )
      }

      const businessDate = getDateStrInTimezone(openSession.openedAt, timezone)
      const businessDateAsDate = new Date(`${businessDate}T00:00:00.000Z`)
      const closedAt = new Date()

      const closeUpdate = await tx.businessSession.updateMany({
        where: { id: openSession.id, status: 'OPEN' },
        data: {
          status: 'CLOSED',
          closedAt,
          closedById: userId,
        },
      })

      if (closeUpdate.count === 0) {
        throw new AppError('SESSION_ALREADY_CLOSED', 'This session is already closed.', 409)
      }

      const [ingredients, logs] = await Promise.all([
        tx.ingredient.findMany({
          where: { tenantId, isActive: true },
          select: { id: true, currentStock: true },
        }),
        tx.inventoryLog.findMany({
          where: { tenantId, sessionId: openSession.id },
          select: { ingredientId: true, type: true, quantity: true },
        }),
      ])

      const aggregates = new Map<string, { intake: number; usage: number; waste: number; adjustments: number }>()

      for (const log of logs) {
        const bucket = aggregates.get(log.ingredientId) || {
          intake: 0,
          usage: 0,
          waste: 0,
          adjustments: 0,
        }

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

      for (const ingredient of ingredients) {
        const agg = aggregates.get(ingredient.id) || {
          intake: 0,
          usage: 0,
          waste: 0,
          adjustments: 0,
        }

        const openingStock = Math.max(
          0,
          ingredient.currentStock - agg.intake + agg.usage + agg.waste - agg.adjustments
        )

        await tx.dailyInventory.upsert({
          where: {
            tenantId_ingredientId_sessionId: {
              tenantId,
              ingredientId: ingredient.id,
              sessionId: openSession.id,
            },
          },
          create: {
            tenantId,
            ingredientId: ingredient.id,
            sessionId: openSession.id,
            businessDate: businessDateAsDate,
            openingStock,
            totalIntake: agg.intake,
            totalUsage: agg.usage,
            totalWaste: agg.waste,
            adjustments: agg.adjustments,
            closingStock: ingredient.currentStock,
            closedAt,
            closedById: userId,
          },
          update: {
            businessDate: businessDateAsDate,
            openingStock,
            totalIntake: agg.intake,
            totalUsage: agg.usage,
            totalWaste: agg.waste,
            adjustments: agg.adjustments,
            closingStock: ingredient.currentStock,
            closedAt,
            closedById: userId,
          },
        })
      }

      const closedSession = await tx.businessSession.findUnique({
        where: { id: openSession.id },
        select: sessionSelect,
      })

      return {
        session: closedSession,
        businessDate,
        itemCount: ingredients.length,
      }
    })

    return {
      sessionId: result.session!.id,
      businessDate: result.businessDate,
      closedAt: result.session!.closedAt!.toISOString(),
      itemCount: result.itemCount,
    }
  },
}
