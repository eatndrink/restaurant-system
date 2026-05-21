export interface DisplayTokenPayload {
  tenantId: string
  tenantName: string
  type: 'display'
  iat: number
  exp: number
}

export interface DisplayAuthResponse {
  token: string
  tenantId: string
  tenantName: string
  expiresAt: string
}

export interface DisplayLoginRequest {
  outletCode: string
  displayPin: string
}

export interface DisplayOrder {
  id: string
  sessionSequence: number
  status: string
  type: string
  estimatedPrepTime?: number
  createdAt: string
}

export interface DisplayContext {
  tenantId: string
  tenantName: string
}
