import type { OrderType, PaymentMethod, PaymentStatus } from './order.types'

export type BillReceiptData = {
  tenantName: string
  receiptLogoUrl: string | null
  receiptHeader: string | null
  currency: string

  orderNumber: string
  orderType: OrderType
  tableNumber: string | null
  customerName: string | null
  customerPhone: string | null
  customerAddress: string | null
  createdBy: string
  createdAt: Date
  completedAt: Date | null

  items: {
    productName: string
    variantName: string | null
    quantity: number
    unitPrice: number
    total: number
    notes: string | null
  }[]

  subtotal: number
  taxRate: number
  taxAmount: number
  serviceChargeRate: number
  serviceCharge: number
  deliveryCharge: number
  discount: number
  total: number

  paymentMethod: PaymentMethod | null
  paymentStatus: PaymentStatus
  paidAmount: number | null

  receiptFooter: string | null
}

export type KotData = {
  orderNumber: string
  orderType: OrderType
  tableNumber: string | null
  createdAt: Date

  items: {
    sku: string | null
    quantity: number
    notes: string | null
  }[]

  isReprint: boolean
}

export type ModificationKotItem = {
  sku: string | null
  productName: string
  quantity: number
  notes: string | null
}

export type TokenReceiptData = {
  tenantName: string
  tokenNumber: string
  orderType: OrderType
  estimatedWaitMinutes: number | null
  items: {
    productName: string
    variantName: string | null
    quantity: number
  }[]
  createdAt: Date
}

export type ModificationKotData = {
  orderNumber: string
  orderType: OrderType
  tableNumber: string | null
  modifiedAt: Date
  additions: ModificationKotItem[]
  cancellations: ModificationKotItem[]
}
