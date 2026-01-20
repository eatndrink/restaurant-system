import type { Table } from '@/lib/shared/types/table.types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const tableService = {
  /**
   * Get all tables for current tenant
   */
  getAll: async (): Promise<Table[]> => {
    const response = await apiClient.get(API_ROUTES.TABLES.BASE)
    return response.data
  },
}
