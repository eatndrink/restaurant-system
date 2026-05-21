export type OrderType = "DINE_IN" | "TAKEAWAY" | "DELIVERY"
export type DeliveryZone = "IN_CITY" | "OUT_OF_CITY"
export type OrderStatus = "CONFIRMED" | "PREPARING" | "READY" | "SERVED" | "COMPLETED" | "CANCELLED"
export type OrderStatusFilter = OrderStatus | "all"
export type PaymentStatusFilter = PaymentStatus | "all"
export type OrderSortOption = "latest" | "oldest" | "type"
export type PaymentMethod = "CASH" | "CARD" | "BANK_TRANSFER" | "DIGITAL_WALLET"
export type PaymentStatus = "PENDING" | "PARTIAL" | "PAID" | "REFUNDED"
export type OrderQueryScope = "SESSION" | "DATE_AGGREGATE"

export interface OrderItem {
  id: string
  productVariantId: string
  productName: string
  variantName: string
  sku?: string | null
  excludeFromKOT?: boolean
  quantity: number
  price: number
  notes?: string
  checked?: boolean
}

export interface ResponsibleStaffSummary {
  id: string
  name: string
  avatar: string | null
  staffCode: string | null
  hotkey: string | null
}

export interface AssignableOrderStaff extends ResponsibleStaffSummary {
  roles: Array<{
    id: string
    name: string
  }>
}

export interface Order {
  id: string
  sessionId: string | null
  orderNumber: string
  type: OrderType
  status: OrderStatus
  customerName?: string
  customerPhone?: string
  customerAddress?: string
  tableNumber?: string
  tableId?: string
  items: OrderItem[]
  subtotal: number
  taxAmount: number
  serviceCharge: number
  deliveryCharge: number
  discount: number
  discountReason?: string
  total: number
  paymentStatus: PaymentStatus
  paymentMethod?: PaymentMethod
  paidAmount?: number
  createdById?: string
  createdByName?: string
  responsibleUserId?: string
  responsibleUserName?: string
  responsibleUserAvatar?: string | null
  responsibleUserStaffCode?: string | null
  sessionSequence?: number
  estimatedPrepTime?: number
  createdAt: string
  updatedAt: string
  completedAt?: string
  progress: number
  validNextStatuses?: OrderStatus[]
}

// Request/Response types for API
export interface CreateOrderItemInput {
  productVariantId: string
  quantity: number
  notes?: string
}

export interface CreateOrderRequest {
  type: OrderType
  customerName?: string
  customerPhone?: string
  customerAddress?: string
  deliveryCharge?: number
  tableId?: string
  responsibleUserId?: string
  items: CreateOrderItemInput[]
}

export interface CreateOrderWithPaymentRequest {
  type: OrderType
  customerName?: string
  customerPhone?: string
  customerAddress?: string
  deliveryCharge?: number
  tableId?: string
  responsibleUserId?: string
  items: CreateOrderItemInput[]
  paymentMethod: PaymentMethod
  paidAmount?: number
  discount?: number
  discountReason?: string
  prepay?: boolean
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus
}

export interface UpdateOrderItemsRequest {
  items: CreateOrderItemInput[]
}

export interface UpdateOrderMetadataRequest {
  customerName?: string
  customerPhone?: string
  customerAddress?: string
  deliveryCharge?: number
}

export interface UpdateOrderResponsibleUserRequest {
  responsibleUserId: string
}

export interface ProcessPaymentRequest {
  paymentMethod: PaymentMethod
  paidAmount?: number
  deliveryCharge?: number
  discount?: number
  discountReason?: string
  prepay?: boolean
}

export interface OrderQuery {
  sessionId?: string
  date?: string
  scope?: OrderQueryScope
  status?: OrderStatus
  type?: OrderType
  search?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export function isPrepaidOrder(order: Pick<Order, 'paymentStatus' | 'status'>): boolean {
  return order.paymentStatus === 'PAID' && order.status !== 'COMPLETED' && order.status !== 'CANCELLED'
}
