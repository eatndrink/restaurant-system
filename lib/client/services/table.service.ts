import type { Table, TableWithOrder, TableStatus } from '@/lib/shared/types/table.types'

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

  /**
   * Get table by ID with current order
   */
  getById: async (id: string): Promise<TableWithOrder> => {
    const response = await apiClient.get(API_ROUTES.TABLES.BY_ID(id))
    return response.data
  },

  /**
   * Update table status
   */
  updateStatus: async (id: string, status: TableStatus): Promise<Table> => {
    const response = await apiClient.patch(API_ROUTES.TABLES.BY_ID(id), { status })
    return response.data
  },
}
