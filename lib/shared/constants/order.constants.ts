import type { OrderStatus, OrderType, PaymentStatus } from "../types/order.types"

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  CONFIRMED: "Confirmed",
  PREPARING: "In Progress",
  READY: "Ready to Served",
  SERVED: "Served",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled"
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, "warning" | "primary" | "success" | "default" | "danger"> = {
  CONFIRMED: "primary",
  PREPARING: "warning",
  READY: "success",
  SERVED: "success",
  COMPLETED: "success",
  CANCELLED: "danger"
}

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  DINE_IN: "Dine In",
  TAKEAWAY: "Take Away",
  DELIVERY: "Delivery"
}

export const ORDER_STATUS_PROGRESS: Record<OrderStatus, number> = {
  CONFIRMED: 25,
  PREPARING: 50,
  READY: 75,
  SERVED: 90,
  COMPLETED: 100,
  CANCELLED: 0
}

export const ORDER_STATUS_ACTIONS: Record<OrderStatus, string> = {
  CONFIRMED: "Advance Order",
  PREPARING: "Mark as Ready",
  READY: "Serve to Customer",
  SERVED: "Complete Order",
  COMPLETED: "Order Completed",
  CANCELLED: "Order Cancelled"
}

export const ORDER_STATUS_NEXT_ACTIONS: Record<OrderStatus, Partial<Record<OrderStatus, string>>> = {
  CONFIRMED: {
    PREPARING: "Send to Kitchen",
    COMPLETED: "Complete Order",
    CANCELLED: "Cancel Order"
  },
  PREPARING: {
    READY: "Mark as Ready",
    CANCELLED: "Cancel Order"
  },
  READY: {
    SERVED: "Serve to Customer",
    COMPLETED: "Complete Order",
    CANCELLED: "Cancel Order"
  },
  SERVED: {
    COMPLETED: "Complete Order"
  },
  COMPLETED: {},
  CANCELLED: {}
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Unpaid",
  PARTIAL: "Partial",
  PAID: "Paid",
  REFUNDED: "Refunded"
}

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, "warning" | "secondary" | "success" | "danger"> = {
  PENDING: "warning",
  PARTIAL: "secondary",
  PAID: "success",
  REFUNDED: "danger"
}

export const PREPAID_BADGE = {
  label: "Prepaid",
  color: "success" as const
}
