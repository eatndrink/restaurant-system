import type { Order, OrderItem, OrderStatus } from '@/lib/shared/types'

import { workflowService } from './workflow.service'

import {
  CreateOrderInput,
  UpdateOrderStatusInput,
  UpdateOrderItemsInput,
  ProcessPaymentInput,
  type OrderQueryInput
} from '@/lib/server/validations/order.schema'
import { prisma } from '@/lib/server/prisma'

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
    productId: prismaItem.productId,
    name: prismaItem.product?.name ?? 'Unknown Product',
    quantity: prismaItem.quantity,
    price: prismaItem.unitPrice,
    notes: prismaItem.notes ?? undefined
  }
}

function toOrder(prismaOrder: any): Order {
  return {
    id: prismaOrder.id,
    orderNumber: prismaOrder.orderNumber,
    type: prismaOrder.type,
    status: prismaOrder.status as OrderStatus,
    customerName: prismaOrder.customerName ?? undefined,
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
    createdAt: prismaOrder.createdAt.toISOString(),
    updatedAt: prismaOrder.updatedAt.toISOString(),
    completedAt: prismaOrder.completedAt?.toISOString() ?? undefined,
    progress: calculateOrderProgress(prismaOrder.status)
  }
}


// ============================================================================
// Helper Functions
// ============================================================================

function calculateTotalsFromProducts(
  items: Array<{ productId: string; quantity: number }>,
  products: Array<{ id: string; price: number }>,
  tenantSettings: { taxRate: number; serviceCharge: number }
) {
  let subtotal = 0
  items.forEach(item => {
    const product = products.find(p => p.id === item.productId)
    if (product) {
      subtotal += product.price * item.quantity
    }
  })

  const taxAmount = subtotal * (tenantSettings.taxRate / 100)
  const serviceCharge = subtotal * (tenantSettings.serviceCharge / 100)
  const total = subtotal + taxAmount + serviceCharge

  return { subtotal, taxAmount, serviceCharge, total }
}

async function fetchOrderPrerequisites(
  items: Array<{ productId: string; quantity: number }>,
  tenantId: string,
  tenantSettings: { taxRate: number; serviceCharge: number },
  tableId?: string
) {
  const productIds = items.map(item => item.productId)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [products, orderCount, table] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds }, tenantId },
      select: { id: true, price: true }
    }),
    prisma.order.count({
      where: { tenantId, createdAt: { gte: today } }
    }),
    tableId 
      ? prisma.table.findFirst({ where: { id: tableId, tenantId }, select: { number: true } })
      : null
  ])

  if (products.length !== items.length) {
    throw new Error('Some products not found or do not belong to this tenant')
  }

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const orderNumber = `ORD-${dateStr}-${(orderCount + 1).toString().padStart(3, '0')}`

  const totals = calculateTotalsFromProducts(items, products, tenantSettings)

  return {
    products,
    orderNumber,
    tableNumber: table?.number,
    ...totals
  }
}

// ============================================================================
// Order Service
// ============================================================================

export const orderService = {
  async getOrders(params: OrderQueryInput, tenantId: string) {
    const { page = 1, limit = 10, status, type, search, startDate, endDate } = params

    const whereClause: any = { tenantId }

    if (status) {
      whereClause.status = status
    }

    if (type) {
      whereClause.type = type
    }

    if (search) {
      whereClause.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (startDate || endDate) {
      whereClause.createdAt = {}
      if (startDate) whereClause.createdAt.gte = new Date(startDate)
      if (endDate) whereClause.createdAt.lte = new Date(endDate)
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          items: {
            include: {
              product: {
                select: { name: true }
              }
            }
          },
          table: {
            select: { number: true }
          },
          createdBy: {
            select: { name: true }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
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
        pages: Math.ceil(total / limit)
      }
    }
  },

  async getOrderById(id: string, tenantId: string): Promise<Order | null> {
    const order = await prisma.order.findFirst({
      where: { id, tenantId },
      include: {
        items: {
          include: {
            product: {
              select: { name: true, image: true }
            }
          }
        },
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
    tenantSettings: { taxRate: number; serviceCharge: number }
  ) {
    const { products, orderNumber, tableNumber, subtotal, taxAmount, serviceCharge, total } =
      await fetchOrderPrerequisites(data.items, tenantId, tenantSettings, data.tableId)

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          type: data.type,
          customerName: data.customerName,
          tableId: data.tableId,
          tableNumber,
          tenantId,
          createdById: userId,
          subtotal,
          taxAmount,
          serviceCharge,
          total,
          items: {
            create: data.items.map(item => {
              const product = products.find((p: { id: string; price: number }) => p.id === item.productId)!
              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.price,
                total: product.price * item.quantity,
                notes: item.notes
              }
            })
          }
        },
        include: {
          items: {
            include: {
              product: { select: { name: true } }
            }
          }
        }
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
    tenantSettings: { taxRate: number; serviceCharge: number }
  ) {
    const { products, orderNumber, tableNumber, subtotal, taxAmount, serviceCharge, total } =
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
          tableId: data.tableId,
          tableNumber,
          tenantId,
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
              const product = products.find((p: { id: string; price: number }) => p.id === item.productId)!
              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.price,
                total: product.price * item.quantity,
                notes: item.notes
              }
            })
          }
        },
        include: {
          items: {
            include: {
              product: { select: { name: true } }
            }
          }
        }
      })

      return newOrder
    })

    return toOrder(order)
  },

  /**
   * Update order status
   */
  async updateOrderStatus(
    orderId: string,
    data: UpdateOrderStatusInput,
    tenantId: string
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }

    // Validate transition using workflow service
    const isValidTransition = await workflowService.validateTransition(
      tenantId,
      order.status as OrderStatus,
      data.status as OrderStatus
    )

    if (!isValidTransition) {
      throw new Error(`Cannot transition from ${order.status} to ${data.status}`)
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: data.status,
        ...(data.status === 'COMPLETED' && { completedAt: new Date() })
      },
      include: {
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      }
    })

    return toOrder(updatedOrder)
  },

  async updateOrderItems(
    orderId: string,
    data: UpdateOrderItemsInput,
    tenantId: string,
    tenantSettings: { taxRate: number; serviceCharge: number }
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }

    if (order.status !== 'PENDING') {
      throw new Error('Can only update items for pending orders')
    }

    const productIds = data.items.map(item => item.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, tenantId },
      select: { id: true, price: true }
    })

    if (products.length !== data.items.length) {
      throw new Error('Some products not found or do not belong to this tenant')
    }

    const { subtotal, taxAmount, serviceCharge, total } = calculateTotalsFromProducts(data.items, products, tenantSettings)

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
            const product = products.find((p: { id: string; price: number }) => p.id === item.productId)!
            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: product.price,
              total: product.price * item.quantity,
              notes: item.notes
            }
          })
        }
      },
      include: {
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      }
    })

    return toOrder(updatedOrder)
  },

  /**
   * Process payment for order
   */
  async processPayment(
    orderId: string,
    data: ProcessPaymentInput,
    tenantId: string
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { tableId: true, total: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }

    // Validate payment amount for cash
    if (data.paymentMethod === 'CASH' && data.paidAmount) {
      if (data.paidAmount < order.total) {
        throw new Error('Paid amount is less than order total')
      }
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        paymentMethod: data.paymentMethod,
        paidAmount: data.paidAmount,
        completedAt: new Date()
      },
      include: {
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      }
    })

    // Release table if it was a dine-in order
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

  /**
   * Cancel order
   */
  async cancelOrder(orderId: string, tenantId: string) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true, tableId: true }
    })

    if (!order) {
      throw new Error('Order not found')
    }

    if (order.status === 'COMPLETED') {
      throw new Error('Cannot cancel completed order')
    }

    // Update order to cancelled
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
      include: {
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      }
    })

    // Release table if applicable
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
