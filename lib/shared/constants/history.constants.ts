import type { Column } from "@/components/ui/data-table"
import type { Order, OrderType } from "@/lib/shared/types"

import { ORDER_TYPE_LABELS } from "./order.constants"

export const HISTORY_COLUMNS: Column<Order>[] = [
  {
    uid: "orderNumber",
    name: "Order Number",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "type",
    name: "Order Type",
    sortable: true,
  },
  {
    uid: "tableNumber",
    name: "Table",
    sortable: false,
  },
  {
    uid: "customerName",
    name: "Customer",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "total",
    name: "Total",
    sortable: true,
    sortType: "number",
    align: "end",
  },
  {
    uid: "createdAt",
    name: "Date & Time",
    sortable: true,
    sortType: "date",
  },
]

export const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last7days', label: 'Last 7 Days' },
  { key: 'thisMonth', label: 'This Month' },
] as const

export const HISTORY_STATUS_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'ALL', label: 'All Status' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
]

export const PAYMENT_STATUS_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'ALL', label: 'All Payments' },
  { key: 'PAID', label: 'Paid' },
  { key: 'PENDING', label: 'Unpaid' },
  { key: 'PARTIAL', label: 'Partial' },
]

export const ORDER_TYPE_OPTIONS: Array<{ key: OrderType; label: string }> = (
  Object.entries(ORDER_TYPE_LABELS) as [OrderType, string][]
).map(([key, label]) => ({ key, label }))
