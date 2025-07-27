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
  isGlobal: boolean
  permissions: Permission[]
  createdAt: Date
  updatedAt: Date
}

export interface CreateRoleRequest {
  name: string
  description?: string
  isGlobal?: boolean
  permissionIds: string[]
}

export interface UpdateRoleRequest extends Partial<CreateRoleRequest> {}

export interface CreatePermissionRequest {
  resource: string
  action: string
  description?: string
}

export interface UpdatePermissionRequest extends Partial<CreatePermissionRequest> {}
