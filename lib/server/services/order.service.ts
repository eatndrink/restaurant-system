import type { Order, OrderItem, OrderStatus, TokenTenantSettings } from '@/lib/shared/types'

import { workflowService } from './workflow.service'

import {
  CreateOrderInput,
  UpdateOrderStatusInput,
  UpdateOrderItemsInput,
  ProcessPaymentInput,
  type OrderQueryInput
} from '@/lib/server/validations/order.schema'
import { prisma } from '@/lib/server/prisma'
import { AppError } from '@/lib/server/errors/app-error'
import { getStartOfBusinessDay, getBusinessDayRange, formatOrderNumber, getDateStrInTimezone } from '@/lib/server/utils/timezone'

const INCLUDE_LEGACY_NULL_SESSION_DATA = true

// ============================================================================
// Transform Functions - Map Prisma results to frontend types
// ============================================================================

function calculateOrderProgress(status: string): number {
  const progressMap: Record<string, number> = {
    PENDING: 10,
    CONFIRMED: 25,
    PREPARING: 50,
    READY: 75,
    SERVED: 90,
    COMPLETED: 100,
    CANCELLED: 0
  }
  return progressMap[status] ?? 0
}

function toOrderItem(prismaItem: any): OrderItem {
  return {
    id: prismaItem.id,
    productVariantId: prismaItem.productVariantId,
    productName: prismaItem.productName ?? 'Unknown Product',
    variantName: prismaItem.variantName ?? 'Default',
    quantity: prismaItem.quantity,
    price: prismaItem.unitPrice,
    notes: prismaItem.notes ?? undefined
  }
}

function toOrder(prismaOrder: any): Order {
  return {
    id: prismaOrder.id,
    sessionId: prismaOrder.sessionId ?? null,
    orderNumber: prismaOrder.orderNumber,
    type: prismaOrder.type,
    status: prismaOrder.status as OrderStatus,
    customerName: prismaOrder.customerName ?? undefined,
    customerPhone: prismaOrder.customerPhone ?? undefined,
    tableNumber: prismaOrder.tableNumber ?? prismaOrder.table?.number ?? undefined,
    tableId: prismaOrder.tableId ?? undefined,
    items: prismaOrder.items?.map(toOrderItem) ?? [],
    subtotal: prismaOrder.subtotal,
    taxAmount: prismaOrder.taxAmount,
    serviceCharge: prismaOrder.serviceCharge,
    discount: prismaOrder.discount ?? 0,
    total: prismaOrder.total,
    paymentStatus: prismaOrder.paymentStatus,
    paymentMethod: prismaOrder.paymentMethod ?? undefined,
    paidAmount: prismaOrder.paidAmount ?? undefined,
    createdByName: prismaOrder.createdBy?.name ?? undefined,
    createdAt: prismaOrder.createdAt.toISOString(),
    updatedAt: prismaOrder.updatedAt.toISOString(),
    completedAt: prismaOrder.completedAt?.toISOString() ?? undefined,
    progress: calculateOrderProgress(prismaOrder.status)
  }
}


// ============================================================================
// Helper Functions
// ============================================================================

function calculateTotalsFromVariants(
  items: Array<{ productVariantId: string; quantity: number }>,
  productVariants: Array<{ id: string; price: number }>,
  tenantSettings: { taxRate: number; serviceCharge: number }
) {
  let subtotal = 0
  items.forEach(item => {
    const variant = productVariants.find(pv => pv.id === item.productVariantId)
    if (variant) {
      subtotal += variant.price * item.quantity
    }
  })

  const taxAmount = subtotal * (tenantSettings.taxRate / 100)
  const serviceCharge = subtotal * (tenantSettings.serviceCharge / 100)
  const total = subtotal + taxAmount + serviceCharge

  return { subtotal, taxAmount, serviceCharge, total }
}

async function fetchOrderPrerequisites(
  items: Array<{ productVariantId: string; quantity: number }>,
  tenantId: string,
  tenantSettings: TokenTenantSettings,
  tableId?: string
) {
  const variantIds = items.map(item => item.productVariantId)
  const todayStart = getStartOfBusinessDay(tenantSettings.timezone)

  const [productVariants, orderCount, table] = await Promise.all([
    prisma.productVariant.findMany({
      where: { id: { in: variantIds }, product: { tenantId } },
      select: {
        id: true,
        price: true,
        product: { select: { name: true, tenantId: true } },
        variant: { select: { name: true } }
      }
    }),
    prisma.order.count({
      where: { tenantId, createdAt: { gte: todayStart } }
    }),
    tableId
      ? prisma.table.findFirst({ where: { id: tableId, tenantId }, select: { number: true } })
      : null
  ])

  if (productVariants.length !== items.length) {
    throw new Error('Some product variants not found or do not belong to this tenant')
  }

  const orderNumber = formatOrderNumber(orderCount, tenantSettings.timezone)

  const totals = calculateTotalsFromVariants(items, productVariants, tenantSettings)

  return {
    productVariants,
    orderNumber,
    tableNumber: table?.number,
    ...totals
  }
}

const orderItemsInclude = {
  items: true
}

async function getSessionIdsForDateRange(
  tenantId: string,
  startDate: string,
  endDate: string,
  timezone: string
): Promise<string[]> {
  const { start } = getBusinessDayRange(startDate, timezone)
  const { end } = getBusinessDayRange(endDate, timezone)

  const sessions = await prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: {
        gte: start,
        lte: end,
      },
    },
    select: { id: true },
  })

  return sessions.map((session) => session.id)
}

function normalizeDateInput(dateStr: string, timezone: string): string {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
  if (isDateOnly) {
    return dateStr
  }

  const parsed = new Date(dateStr)
  if (isNaN(parsed.getTime())) {
    throw new Error(`Invalid date input: ${dateStr}`)
  }

  return getDateStrInTimezone(parsed, timezone)
}

function assertOrderBelongsToOpenSession(
  order: { sessionId: string | null },
  openSessionId: string
) {
  if (order.sessionId !== openSessionId) {
    throw new AppError(
      'ORDER_SESSION_MISMATCH',
      'This order belongs to a different/closed session and cannot be changed.',
      409
    )
  }
}

// ============================================================================
// Order Service
// ============================================================================

export const orderService = {
  async getOrders(params: OrderQueryInput, tenantId: string, tenantSettings?: TokenTenantSettings | null) {
    const {
      page = 1,
      limit = 10,
      sessionId,
      date,
      scope,
      status,
      type,
      search,
      startDate,
      endDate
    } = params
    const timezone = tenantSettings?.timezone || 'Asia/Karachi'

    const whereClause: any = { tenantId }
    const andClauses: any[] = []

    if (status) {
      whereClause.status = status
    }

    if (type) {
      whereClause.type = type
    }

    if (search) {
      andClauses.push({
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { customerName: { contains: search, mode: 'insensitive' } }
        ]
      })
    }

    if (sessionId) {
      whereClause.sessionId = sessionId
    } else if (scope === 'SESSION') {
      whereClause.sessionId = { in: [] }
    } else {
      const shouldUseDateAggregate =
        scope === 'DATE_AGGREGATE' || Boolean(date || startDate || endDate)

      if (shouldUseDateAggregate) {
        const rawStart = date || startDate || endDate
        const rawEnd = date || endDate || startDate

        if (rawStart && rawEnd) {
          const normalizedStart = normalizeDateInput(rawStart, timezone)
          const normalizedEnd = normalizeDateInput(rawEnd, timezone)
          const sessionIds = await getSessionIdsForDateRange(tenantId, normalizedStart, normalizedEnd, timezone)
          const startBoundary = getBusinessDayRange(normalizedStart, timezone).start
          const endBoundary = getBusinessDayRange(normalizedEnd, timezone).end
          const aggregateOr: any[] = []

          if (sessionIds.length > 0) {
            aggregateOr.push({ sessionId: { in: sessionIds } })
          }

          if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
            aggregateOr.push({
              sessionId: null,
              createdAt: {
                gte: startBoundary,
                lte: endBoundary,
              }
            })
          }

          if (aggregateOr.length === 0) {
            whereClause.sessionId = { in: [] }
          } else {
            andClauses.push({ OR: aggregateOr })
          }
        }
      }
    }

    if (andClauses.length > 0) {
      whereClause.AND = andClauses
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          ...orderItemsInclude,
          table: {
            select: { number: true }
          },
          createdBy: {
            select: { name: true }
          }
        },
        skip: limit === -1 ? undefined : (page - 1) * limit,
        take: limit === -1 ? undefined : limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.order.count({ where: whereClause })
    ])

    return {
      orders: orders.map(toOrder),
      pagination: {
        page,
        limit,
        total,
        pages: limit === -1 ? 1 : Math.ceil(total / limit)
      }
    }
  },

  async getOrderById(id: string, tenantId: string): Promise<Order | null> {
    const order = await prisma.order.findFirst({
      where: { id, tenantId },
      include: {
        ...orderItemsInclude,
        table: {
          select: { number: true, name: true }
        },
        createdBy: {
          select: { name: true, email: true }
        }
      }
    })

    return order ? toOrder(order) : null
  },

  async createOrder(
    data: CreateOrderInput,
    userId: string,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string
  ) {
    const { productVariants, orderNumber, tableNumber, subtotal, taxAmount, serviceCharge, total } =
      await fetchOrderPrerequisites(data.items, tenantId, tenantSettings, data.tableId)

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          type: data.type,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          tableId: data.tableId,
          tableNumber,
          tenantId,
          sessionId,
          createdById: userId,
          subtotal,
          taxAmount,
          serviceCharge,
          total,
          items: {
            create: data.items.map(item => {
              const pv = productVariants.find(v => v.id === item.productVariantId)!
              return {
                productVariantId: item.productVariantId,
                productName: pv.product.name,
                variantName: pv.variant.name,
                quantity: item.quantity,
                unitPrice: pv.price,
                total: pv.price * item.quantity,
                notes: item.notes
              }
            })
          }
        },
        include: orderItemsInclude
      })

      if (data.tableId && data.type === 'DINE_IN') {
        await tx.table.update({
          where: { id: data.tableId },
          data: { status: 'OCCUPIED', currentOrderId: newOrder.id }
        })
      }

      return newOrder
    })

    return toOrder(order)
  },

  async createOrderWithPayment(
    data: CreateOrderInput & { paymentMethod: string; paidAmount?: number },
    userId: string,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string
  ) {
    const { productVariants, orderNumber, tableNumber, subtotal, taxAmount, serviceCharge, total } =
      await fetchOrderPrerequisites(data.items, tenantId, tenantSettings, data.tableId)

    if (data.paymentMethod === 'CASH' && data.paidAmount && data.paidAmount < total) {
      throw new Error('Paid amount is less than order total')
    }

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          type: data.type,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          tableId: data.tableId,
          tableNumber,
          tenantId,
          sessionId,
          createdById: userId,
          subtotal,
          taxAmount,
          serviceCharge,
          total,
          status: 'COMPLETED',
          paymentStatus: 'PAID',
          paymentMethod: data.paymentMethod as any,
          paidAmount: data.paidAmount,
          completedAt: new Date(),
          items: {
            create: data.items.map(item => {
              const pv = productVariants.find(v => v.id === item.productVariantId)!
              return {
                productVariantId: item.productVariantId,
                productName: pv.product.name,
                variantName: pv.variant.name,
                quantity: item.quantity,
                unitPrice: pv.price,
                total: pv.price * item.quantity,
                notes: item.notes
              }
            })
          }
        },
        include: orderItemsInclude
      })

      return newOrder
    })

    return toOrder(order)
  },

  async updateOrderStatus(
    orderId: string,
    data: UpdateOrderStatusInput,
    tenantId: string,
    sessionId: string
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true, sessionId: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }
    assertOrderBelongsToOpenSession(order, sessionId)

    const isValidTransition = await workflowService.validateTransition(
      tenantId,
      order.status as OrderStatus,
      data.status as OrderStatus
    )

    if (!isValidTransition) {
      throw new Error(`Cannot transition from ${order.status} to ${data.status}`)
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: data.status,
        ...(data.status === 'COMPLETED' && { completedAt: new Date() })
      },
      include: orderItemsInclude
    })

    return toOrder(updatedOrder)
  },

  async updateOrderItems(
    orderId: string,
    data: UpdateOrderItemsInput,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true, sessionId: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }
    assertOrderBelongsToOpenSession(order, sessionId)

    if (order.status !== 'PENDING') {
      throw new Error('Can only update items for pending orders')
    }

    const variantIds = data.items.map(item => item.productVariantId)
    const productVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, product: { tenantId } },
      select: {
        id: true,
        price: true,
        product: { select: { name: true } },
        variant: { select: { name: true } }
      }
    })

    if (productVariants.length !== data.items.length) {
      throw new Error('Some product variants not found or do not belong to this tenant')
    }

    const { subtotal, taxAmount, serviceCharge, total } = calculateTotalsFromVariants(data.items, productVariants, tenantSettings)

    await prisma.orderItem.deleteMany({ where: { orderId } })

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        subtotal,
        taxAmount,
        serviceCharge,
        total,
        items: {
          create: data.items.map(item => {
            const pv = productVariants.find(v => v.id === item.productVariantId)!
            return {
              productVariantId: item.productVariantId,
              productName: pv.product.name,
              variantName: pv.variant.name,
              quantity: item.quantity,
              unitPrice: pv.price,
              total: pv.price * item.quantity,
              notes: item.notes
            }
          })
        }
      },
      include: orderItemsInclude
    })

    return toOrder(updatedOrder)
  },

  async processPayment(
    orderId: string,
    data: ProcessPaymentInput,
    tenantId: string,
    sessionId: string
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { tableId: true, total: true, sessionId: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }
    assertOrderBelongsToOpenSession(order, sessionId)

    if (data.paymentMethod === 'CASH' && data.paidAmount) {
      if (data.paidAmount < order.total) {
        throw new Error('Paid amount is less than order total')
      }
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        paymentMethod: data.paymentMethod,
        paidAmount: data.paidAmount,
        completedAt: new Date()
      },
      include: orderItemsInclude
    })

    if (order.tableId) {
      await prisma.table.update({
        where: { id: order.tableId },
        data: {
          status: 'AVAILABLE',
          currentOrderId: null
        }
      })
    }

    return toOrder(updatedOrder)
  },

  async cancelOrder(orderId: string, tenantId: string, sessionId: string) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true, tableId: true, sessionId: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }
    assertOrderBelongsToOpenSession(order, sessionId)

    if (order.status === 'COMPLETED') {
      throw new Error('Cannot cancel completed order')
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
      include: orderItemsInclude
    })

    if (order.tableId) {
      await prisma.table.update({
        where: { id: order.tableId },
        data: {
          status: 'AVAILABLE',
          currentOrderId: null
        }
      })
    }

    return toOrder(updatedOrder)
  }
}
