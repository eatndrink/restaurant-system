import type { DailyCashBook } from './expense.types'
import type { OrderStatus, OrderType, PaymentMethod, PaymentStatus } from './order.types'
import type { BusinessSessionSummary } from './session.types'

export type DashboardScopeMode = 'ACTIVE_SESSION' | 'BUSINESS_DATE'

export interface DashboardRecentOrder {
  id: string
  orderNumber: string
  customerName: string | null
  tableNumber: string | null
  type: OrderType
  status: OrderStatus
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod | null
  total: number
  createdAt: string
}

export interface DashboardLowStockItem {
  id: string
  name: string
  currentStock: number
  lowStockThreshold: number
  usageUnit: string
}

export interface DashboardOrdersOverview {
  total: number
  active: number
  completed: number
  cancelled: number
  statusBreakdown: Array<{
    status: OrderStatus
    count: number
  }>
  recentOrders: DashboardRecentOrder[]
}

export interface DashboardCashBookOverview {
  snapshot: DailyCashBook
  expenseEntryCount: number
  distinctExpenseCategoryCount: number
  paymentBreakdown: Array<{
    paymentMethod: PaymentMethod
    total: number
    count: number
  }>
}

export interface DashboardTablesOverview {
  total: number
  occupied: number
  available: number
  reserved: number
  attention: number
}

export interface DashboardInventoryOverview {
  totalIngredients: number
  lowStockCount: number
  outOfStockCount: number
  lowStockItems: DashboardLowStockItem[]
}

export interface DashboardOverview {
  businessDate: string
  scopeMode: DashboardScopeMode
  session: BusinessSessionSummary | null
  orders: DashboardOrdersOverview | null
  cashBook: DashboardCashBookOverview | null
  tables: DashboardTablesOverview | null
  inventory: DashboardInventoryOverview | null
}
