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
// Order Service
// ============================================================================

export const orderService = {
  async generateOrderNumber(tenantId: string): Promise<string> {
    const count = await prisma.order.count({
      where: { tenantId }
    })

    const orderNum = (count + 1).toString().padStart(3, '0')
    return `ORD-${orderNum}`
  },

  async calculateOrderTotals(
    items: Array<{ productId: string; quantity: number }>,
    tenantId: string
  ) {
    const productIds = items.map(item => item.productId)
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        tenantId
      },
      select: { id: true, price: true }
    })

    if (products.length !== items.length) {
      throw new Error('Some products not found or do not belong to this tenant')
    }

    // Calculate subtotal
    let subtotal = 0
    items.forEach(item => {
      const product = products.find(p => p.id === item.productId)
      if (product) {
        subtotal += product.price * item.quantity
      }
    })

    // Get tenant settings for tax and service charge
    const settings = await prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: { taxRate: true, serviceCharge: true }
    })

    const taxRate = settings?.taxRate || 0
    const serviceChargeRate = settings?.serviceCharge || 0

    const taxAmount = subtotal * (taxRate / 100)
    const serviceCharge = subtotal * (serviceChargeRate / 100)
    const total = subtotal + taxAmount + serviceCharge

    return {
      subtotal,
      taxAmount,
      serviceCharge,
      total,
      products
    }
  },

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

  /**
   * Get order by ID
   */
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

  /**
   * Create new order
   */
  async createOrder(
    data: CreateOrderInput,
    userId: string,
    tenantId: string
  ) {
    const { subtotal, taxAmount, serviceCharge, total, products } =
      await this.calculateOrderTotals(data.items, tenantId)

    const orderNumber = await this.generateOrderNumber(tenantId)

    // Get table number if tableId provided
    let tableNumber: string | undefined
    if (data.tableId) {
      const table = await prisma.table.findFirst({
        where: { id: data.tableId, tenantId },
        select: { number: true }
      })
      tableNumber = table?.number
    }

    // Create order with items
    const order = await prisma.order.create({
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
            const product = products.find(p => p.id === item.productId)!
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

    // Update table status if dine-in
    if (data.tableId && data.type === 'DINE_IN') {
      await prisma.table.update({
        where: { id: data.tableId },
        data: {
          status: 'OCCUPIED',
          currentOrderId: order.id
        }
      })
    }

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

  /**
   * Update order items (only if status is PENDING)
   */
  async updateOrderItems(
    orderId: string,
    data: UpdateOrderItemsInput,
    tenantId: string
  ) {
    // Check order status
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

    const { subtotal, taxAmount, serviceCharge, total, products } =
      await this.calculateOrderTotals(data.items, tenantId)

    // Delete existing items and create new ones
    await prisma.orderItem.deleteMany({
      where: { orderId }
    })

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        subtotal,
        taxAmount,
        serviceCharge,
        total,
        items: {
          create: data.items.map(item => {
            const product = products.find(p => p.id === item.productId)!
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
