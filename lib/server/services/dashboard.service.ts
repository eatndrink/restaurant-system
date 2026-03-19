import type {
  DashboardOverview,
  DashboardOrdersOverview,
  DashboardTablesOverview,
  DashboardInventoryOverview,
  DashboardCashBookOverview,
  DashboardRecentOrder,
  TokenTenantSettings,
  OrderStatus,
  PaymentMethod,
} from '@/lib/shared/types'
import type { Prisma } from '@prisma/client'

import { prisma } from '@/lib/server/prisma'
import { businessSessionService } from '@/lib/server/services/business-session.service'
import { cashBookService } from '@/lib/server/services/cash-book.service'
import { workflowService } from '@/lib/server/services/workflow.service'
import { getVisibleOrderNumber } from '@/lib/server/utils/order-number'
import { getBusinessDayRange, getDateStrInTimezone } from '@/lib/server/utils/timezone'

const INCLUDE_LEGACY_NULL_SESSION_DATA = true
const RECENT_ORDERS_LIMIT = 8
const LOW_STOCK_ITEMS_LIMIT = 6

const PAYMENT_METHOD_ORDER: PaymentMethod[] = [
  'CASH',
  'CARD',
  'BANK_TRANSFER',
  'DIGITAL_WALLET',
]

function hasPermission(
  permissions: string[],
  isSuperAdmin: boolean,
  permission: string
) {
  return isSuperAdmin || permissions.includes(permission)
}

async function buildScopedOrderWhere(
  tenantId: string,
  businessDate: string,
  timezone: string,
  currentSessionId?: string
): Promise<Prisma.OrderWhereInput> {
  if (currentSessionId) {
    return {
      tenantId,
      sessionId: currentSessionId,
    }
  }

  const { start, end } = getBusinessDayRange(businessDate, timezone)
  const sessions = await prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: {
        gte: start,
        lte: end,
      },
    },
    select: {
      id: true,
    },
  })

  const sessionIds = sessions.map((session) => session.id)
  const scopeOr: Prisma.OrderWhereInput[] = []

  if (sessionIds.length > 0) {
    scopeOr.push({ sessionId: { in: sessionIds } })
  }

  if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
    scopeOr.push({
      sessionId: null,
      createdAt: {
        gte: start,
        lte: end,
      },
    })
  }

  if (scopeOr.length === 0) {
    return {
      tenantId,
      sessionId: { in: [] as string[] },
    }
  }

  return {
    tenantId,
    OR: scopeOr,
  }
}

function buildOrdersOverview(
  workflowStatuses: OrderStatus[],
  statusRows: Array<{ status: OrderStatus; _count: { _all: number } }>,
  recentOrders: DashboardRecentOrder[]
): DashboardOrdersOverview {
  const counts = new Map<OrderStatus, number>()
  const statusOrder = [...workflowStatuses]

  for (const row of statusRows) {
    counts.set(row.status, row._count._all)
  }

  if (!statusOrder.includes('CANCELLED')) {
    statusOrder.push('CANCELLED')
  }

  const total = statusOrder.reduce((sum, status) => sum + (counts.get(status) ?? 0), 0)
  const completed = counts.get('COMPLETED') ?? 0
  const cancelled = counts.get('CANCELLED') ?? 0
  const active = total - completed - cancelled

  return {
    total,
    active,
    completed,
    cancelled,
    statusBreakdown: statusOrder.map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    })),
    recentOrders,
  }
}

function buildCashBookOverview(
  snapshot: Awaited<ReturnType<typeof cashBookService.getDailySummary>>,
  paymentRows: Array<{
    paymentMethod: PaymentMethod | null
    _count: { _all: number }
    _sum: { total: number | null }
  }>
): DashboardCashBookOverview {
  const paymentRowMap = new Map(
    paymentRows
      .filter((row): row is {
        paymentMethod: PaymentMethod
        _count: { _all: number }
        _sum: { total: number | null }
      } => Boolean(row.paymentMethod))
      .map((row) => [row.paymentMethod, row])
  )

  const expenseEntryCount = snapshot.expenses.items.reduce((sum, item) => sum + item.count, 0)

  return {
    snapshot,
    expenseEntryCount,
    distinctExpenseCategoryCount: snapshot.expenses.items.length,
    paymentBreakdown: PAYMENT_METHOD_ORDER
      .map((paymentMethod) => {
        const row = paymentRowMap.get(paymentMethod)
        const totalFromOrders = row?._sum.total ?? 0

        if (!row && totalFromOrders === 0) {
          return null
        }

        return {
          paymentMethod,
          total: totalFromOrders,
          count: row?._count._all ?? 0,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  }
}

function buildTablesOverview(
  rows: Array<{ status: string; _count: { _all: number } }>
): DashboardTablesOverview {
  const counts = new Map(rows.map((row) => [row.status, row._count._all]))

  return {
    total: rows.reduce((sum, row) => sum + row._count._all, 0),
    occupied: counts.get('OCCUPIED') ?? 0,
    available: counts.get('AVAILABLE') ?? 0,
    reserved: counts.get('RESERVED') ?? 0,
    attention: (counts.get('CLEANING') ?? 0) + (counts.get('OUT_OF_ORDER') ?? 0),
  }
}

function buildInventoryOverview(
  ingredients: Array<{
    id: string
    name: string
    currentStock: number
    lowStockThreshold: number
    usageUnit: string
  }>
): DashboardInventoryOverview {
  const lowStockItems = ingredients
    .filter((ingredient) => ingredient.currentStock <= ingredient.lowStockThreshold)
    .sort((left, right) => {
      const leftPriority = left.currentStock <= 0 ? -1 : left.currentStock - left.lowStockThreshold
      const rightPriority = right.currentStock <= 0 ? -1 : right.currentStock - right.lowStockThreshold

      if (leftPriority === rightPriority) {
        return left.currentStock - right.currentStock
      }

      return leftPriority - rightPriority
    })

  return {
    totalIngredients: ingredients.length,
    lowStockCount: lowStockItems.length,
    outOfStockCount: lowStockItems.filter((ingredient) => ingredient.currentStock <= 0).length,
    lowStockItems: lowStockItems.slice(0, LOW_STOCK_ITEMS_LIMIT),
  }
}

export const dashboardService = {
  async getOverview(
    tenantId: string,
    permissions: string[],
    isSuperAdmin: boolean,
    tenantSettings?: TokenTenantSettings | null
  ): Promise<DashboardOverview> {
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'
    const canViewOrders = hasPermission(permissions, isSuperAdmin, 'orders.read')
    const canViewTables = hasPermission(permissions, isSuperAdmin, 'tables.read')
    const canViewInventory = hasPermission(permissions, isSuperAdmin, 'ingredients.read')
    const canViewCashBook = hasPermission(permissions, isSuperAdmin, 'expenses.read')

    const session = await businessSessionService.getCurrentOpenSession(tenantId)
    const businessDate = session
      ? getDateStrInTimezone(new Date(session.openedAt), timezone)
      : getDateStrInTimezone(new Date(), timezone)
    const scopeMode = session ? 'ACTIVE_SESSION' : 'BUSINESS_DATE'

    const orderScopeWhere = canViewOrders || canViewCashBook
      ? await buildScopedOrderWhere(tenantId, businessDate, timezone, session?.id)
      : null

    const [
      enabledStatuses,
      orderStatusRows,
      recentOrderRows,
      paymentBreakdownRows,
      tableStatusRows,
      ingredientRows,
      cashBookSnapshot,
    ] = await Promise.all([
      canViewOrders
        ? workflowService.getEnabledStatuses(tenantId)
        : Promise.resolve(null),
      canViewOrders && orderScopeWhere
        ? prisma.order.groupBy({
            by: ['status'],
            where: orderScopeWhere,
            _count: {
              _all: true,
            },
          })
        : Promise.resolve(null),
      canViewOrders && orderScopeWhere
        ? prisma.order.findMany({
            where: orderScopeWhere,
            select: {
              id: true,
              orderNumber: true,
              displayOrderNumber: true,
              customerName: true,
              tableNumber: true,
              type: true,
              status: true,
              paymentStatus: true,
              paymentMethod: true,
              total: true,
              createdAt: true,
            },
            orderBy: {
              createdAt: 'desc',
            },
            take: RECENT_ORDERS_LIMIT,
          })
        : Promise.resolve(null),
      canViewCashBook && orderScopeWhere
        ? prisma.order.groupBy({
            by: ['paymentMethod'],
            where: {
              ...orderScopeWhere,
              paymentStatus: 'PAID',
              paymentMethod: {
                not: null,
              },
            },
            _count: {
              _all: true,
            },
            _sum: {
              total: true,
            },
          })
        : Promise.resolve(null),
      canViewTables
        ? prisma.table.groupBy({
            by: ['status'],
            where: {
              tenantId,
            },
            _count: {
              _all: true,
            },
          })
        : Promise.resolve(null),
      canViewInventory
        ? prisma.ingredient.findMany({
            where: {
              tenantId,
              isActive: true,
            },
            select: {
              id: true,
              name: true,
              currentStock: true,
              lowStockThreshold: true,
              usageUnit: true,
            },
            orderBy: {
              name: 'asc',
            },
          })
        : Promise.resolve(null),
      canViewCashBook
        ? cashBookService.getDailySummary(businessDate, tenantId, tenantSettings, session?.id)
        : Promise.resolve(null),
    ])

    const recentOrders = (recentOrderRows ?? []).map<DashboardRecentOrder>((order) => ({
      id: order.id,
      orderNumber: getVisibleOrderNumber(order) ?? order.orderNumber,
      customerName: order.customerName ?? null,
      tableNumber: order.tableNumber ?? null,
      type: order.type,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod ?? null,
      total: order.total,
      createdAt: order.createdAt.toISOString(),
    }))

    return {
      businessDate,
      scopeMode,
      session,
      orders: orderStatusRows && enabledStatuses
        ? buildOrdersOverview(enabledStatuses, orderStatusRows, recentOrders)
        : null,
      cashBook: cashBookSnapshot
        ? buildCashBookOverview(cashBookSnapshot, paymentBreakdownRows ?? [])
        : null,
      tables: tableStatusRows ? buildTablesOverview(tableStatusRows) : null,
      inventory: ingredientRows ? buildInventoryOverview(ingredientRows) : null,
    }
  },
}
