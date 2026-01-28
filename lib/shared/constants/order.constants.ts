import type { OrderStatus, OrderType } from "../types/order.types"

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "In Progress",
  READY: "Ready to Served",
  SERVED: "Served",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled"
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, "warning" | "primary" | "success" | "default" | "danger"> = {
  PENDING: "warning",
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
  PENDING: 10,
  CONFIRMED: 30,
  PREPARING: 50,
  READY: 75,
  SERVED: 90,
  COMPLETED: 100,
  CANCELLED: 0
}

export const ORDER_STATUS_ACTIONS: Record<OrderStatus, string> = {
  PENDING: "Confirm Order",
  CONFIRMED: "Send to Kitchen",
  PREPARING: "Mark as Ready",
  READY: "Serve to Customer",
  SERVED: "Complete Order",
  COMPLETED: "Order Completed",
  CANCELLED: "Order Cancelled"
}

export const ORDER_STATUS_NEXT_ACTIONS: Record<OrderStatus, Partial<Record<OrderStatus, string>>> = {
  PENDING: {
    CONFIRMED: "Confirm Order",
    COMPLETED: "Complete Immediately",
    CANCELLED: "Cancel Order"
  },
  CONFIRMED: {
    PREPARING: "Send to Kitchen",
    CANCELLED: "Cancel Order"
  },
  PREPARING: {
    READY: "Mark as Ready",
    CANCELLED: "Cancel Order"
  },
  READY: {
    SERVED: "Serve to Customer",
    CANCELLED: "Cancel Order"
  },
  SERVED: {
    COMPLETED: "Complete Order"
  },
  COMPLETED: {},
  CANCELLED: {}
}
