import apiClient from '@/lib/api-client'

export interface Tenant {
  id: string
  name: string
  slug: string
  address: string
  phone: string
  email: string | null
  logo: string | null
  isActive: boolean
}

export interface Employee {
  id: string
  name: string
  email: string
  avatar: string | null
  role: string
  tenantId: string | null
}

export interface LoginCredentials {
  tenantId: string
  userId: string
  pin: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: string | null
  roles: Array<{
    name: string
    permissions: Array<{
      resource: string
      action: string
    }>
  }>
  tenantId: string | null
  tenant: Tenant | null
}

// API Services
export const tenantService = {
  getAll: async (): Promise<Tenant[]> => {
    const response = await apiClient.get('/tenants')
    return response.data
  },

  getEmployees: async (tenantId: string): Promise<Employee[]> => {
    const response = await apiClient.get(`/tenants/${tenantId}/employees`)
    return response.data
  },
}

export const authService = {
  loginWithPin: async (credentials: LoginCredentials): Promise<{ user: AuthUser; token: string }> => {
    const response = await apiClient.post('/auth/pin-login', credentials)
    return response.data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
    localStorage.removeItem('authToken')
    localStorage.removeItem('currentUser')
  },
}
