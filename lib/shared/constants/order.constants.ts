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
