import type { Tenant } from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'

export const tenantService = {
  // Get all tenants
  getAll: async (): Promise<Tenant[]> => {
    const response = await apiClient.get<any>('/tenants')
    return response.data
  }
}
