export interface LoginCredentials {
  tenantId: string | null // Allow null for Super Admin
  userId: string
  pin: string
}

export interface LoginResponse {
  user: import('./user.types').AuthUser
  token: string
  expiresAt: Date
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
