export interface LoginCredentials {
  tenantId: string | null // Allow null for Super Admin
  userId: string
  pin: string
}

export interface LoginResponse {
  user: import('./user').AuthUser
  token: string
  expiresAt: Date
}

export interface AuthState {
  user: import('./user').AuthUser | null
  token: string | null
  isAuthenticated: boolean
  currentTenant: import('./tenant').Tenant | null
}

export interface SessionInfo {
  id: string
  userId: string
  tenantId: string | null
  token: string
  expiresAt: Date
  createdAt: Date
  lastActivityAt: Date
}
