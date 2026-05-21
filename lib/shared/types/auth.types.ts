export interface Permission {
  id: string
  resource: string
  action: string
  description: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Role {
  id: string
  name: string
  description: string | null
  isSystem: boolean
  permissions: Permission[]
  createdAt: Date
  updatedAt: Date
}

export interface TokenTenantSettings {
  taxRate: number
  serviceCharge: number
  timezone: string
  enableRealtimeOrders: boolean
  enablePWAPrompt: boolean
  enableTableManagement: boolean
  enableExpenseTracking: boolean
  enableSelfServiceDisplay: boolean
  defaultPrepTime: number
  queueIncrement: number
  maxQueueAdd: number
  maxWaitTime: number
}

export interface AccessTokenPayload {
  userId: string
  tenantId: string | null
  userName?: string
  tenantName?: string
  tenantSettings?: TokenTenantSettings | null
  permissions: string[]
  isSuperAdmin: boolean
  mustChangePassword?: boolean
  type: 'access'
  iat: number
  exp: number
}

export interface RefreshTokenPayload {
  userId: string
  tenantId: string | null
  type: 'refresh'
  iat: number
  exp: number
}

export interface CreateRoleRequest {
  name: string
  description?: string
  isSystem?: boolean
  permissionIds: string[]
}

export interface UpdateRoleRequest extends Partial<CreateRoleRequest> {}

export interface CreatePermissionRequest {
  resource: string
  action: string
  description?: string
}

export interface UpdatePermissionRequest extends Partial<CreatePermissionRequest> {}
