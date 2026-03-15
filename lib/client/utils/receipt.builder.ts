import type { Order, TenantSettings, BillReceiptData, KotData } from '@/lib/shared/types'

export function buildBillReceiptData(
  order: Order,
  tenantSettings: TenantSettings,
  tenantName: string
): BillReceiptData {
  return {
    tenantName,
    receiptHeader: tenantSettings.receiptHeader,
    currency: tenantSettings.currency,

    orderNumber: order.orderNumber,
    orderType: order.type,
    tableNumber: order.tableNumber ?? null,
    customerName: order.customerName ?? null,
    customerPhone: order.customerPhone ?? null,
    customerAddress: order.customerAddress ?? null,
    createdBy: order.createdByName ?? 'Staff',
    createdAt: new Date(order.createdAt),
    completedAt: order.completedAt ? new Date(order.completedAt) : null,

    items: order.items.map(item => ({
      productName: item.productName,
      variantName: item.variantName !== 'Default' ? item.variantName : null,
      quantity: item.quantity,
      unitPrice: item.price,
      total: item.price * item.quantity,
      notes: item.notes ?? null,
    })),

    subtotal: order.subtotal,
    taxRate: tenantSettings.taxRate,
    taxAmount: order.taxAmount,
    serviceChargeRate: tenantSettings.serviceCharge,
    serviceCharge: order.serviceCharge,
    deliveryCharge: order.deliveryCharge,
    discount: order.discount,
    total: order.total,

    paymentMethod: order.paymentMethod ?? null,
    paymentStatus: order.paymentStatus,
    paidAmount: order.paidAmount ?? null,

    receiptFooter: tenantSettings.receiptFooter,
  }
}

export function buildKotData(order: Order): KotData {
  const isReprint = order.status !== 'CONFIRMED'

  return {
    orderNumber: order.orderNumber,
    orderType: order.type,
    tableNumber: order.tableNumber ?? null,
    createdAt: new Date(order.createdAt),

    items: order.items.map(item => ({
      sku: item.sku ?? null,
      quantity: item.quantity,
      notes: item.notes ?? null,
    })),

    isReprint,
  }
}
