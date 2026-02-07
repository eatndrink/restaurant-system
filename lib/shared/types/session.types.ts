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
