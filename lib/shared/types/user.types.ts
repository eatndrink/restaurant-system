export interface User {
  id: string
  name: string
  email: string
  avatar: string | null
  pin: string | null
  isActive: boolean
  tenantId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface UserProfile {
  id: string
  userId: string
  tenantId: string | null
  position: string | null
  phone: string | null
  address: string | null
  hireDate: Date | null
  isActive: boolean
}

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: string | null
  tenantId: string | null
  tenant: {
    id: string
    name: string
    slug: string
  } | null
  roles: Array<{
    id: string
    name: string
    permissions: Array<{
      id: string
      resource: string
      action: string
    }>
  }>
}

export interface Employee {
  id: string
  name: string
  email: string
  avatar: string | null
  role: string
  tenantId: string | null
  position: string | null
  isActive: boolean
  isGlobal?: boolean // Added for Super Admin identification
}

export interface CreateUserRequest {
  name: string
  email: string
  pin?: string
  tenantId?: string
  avatarUploadId?: string
  removeAvatar?: boolean
  roleIds: string[]
  profile?: {
    position?: string
    phone?: string
    address?: string
    hireDate?: Date
  }
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  isActive?: boolean
}
