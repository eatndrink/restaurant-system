import type { TenantSettings } from './tenant.types'
import type { AuthUser } from './user.types'
import type { OrderStatus, PaymentStatus } from './order.types'
import type { TableStatus } from './table.types'

export interface StaffLoginCredentials {
  outletCode: string
  staffCode: string
  pin: string
}

export interface AdminLoginCredentials {
  email: string
  password: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ChangePinRequest {
  currentPin: string
  newPin: string
}

export interface ChangePinResponse {
  user: AuthUser
}

export interface LoginResponse {
  user: AuthUser
  tenantSettings?: TenantSettings | null
  token: string
  expiresAt: Date
  mustChangePassword?: boolean
}

export type BusinessSessionStatus = 'OPEN' | 'CLOSED'

export interface BusinessSessionSummary {
  id: string
  status: BusinessSessionStatus
  openingCash: number
  openedAt: string
  openedById: string
  openedByName: string | null
  closedAt: string | null
  closedById: string | null
  closedByName: string | null
  createdAt: string
  updatedAt: string
}

export interface BusinessSessionListItem {
  id: string
  status: BusinessSessionStatus
  openedAt: string
  closedAt: string | null
  openedByName: string | null
  businessDate: string
}

export interface BusinessSessionListQuery {
  date?: string
  startDate?: string
  endDate?: string
  status?: BusinessSessionStatus
}

export interface OpenSessionRequest {
  openingCash?: number
}

export interface CloseSessionResponse {
  sessionId: string
  businessDate: string
  closedAt: string
  itemCount: number
}

export interface SessionCloseOrderBlocker {
  id: string
  orderNumber: string
  tableNumber: string | null
  status: OrderStatus
  paymentStatus: PaymentStatus
  total: number
  businessDate: string | null
}

export interface SessionCloseTableBlocker {
  id: string
  number: string
  status: TableStatus
  currentOrderId: string | null
  currentOrderNumber: string | null
}

export interface SessionCloseGuard {
  canClose: boolean
  sessionId: string
  currentSessionOrderCount: number
  occupiedTableCount: number
  blockingOrders: SessionCloseOrderBlocker[]
  blockingTables: SessionCloseTableBlocker[]
  cashSummary: {
    openingCash: number
    cashIn: number
    cashOut: number
    cashInHand: number
  }
}
