import type {
  InventoryLogsResponse,
  InventoryLogsQuery,
  DailyInventoryReport,
  CloseDayRequest,
  CloseDayResponse,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const inventoryLogService = {
  getLogs: async (params?: InventoryLogsQuery): Promise<InventoryLogsResponse> => {
    const response = await apiClient.get(API_ROUTES.INGREDIENTS.LOGS, { params })
    return response.data
  },

  getDailyReport: async (params?: { date?: string; sessionId?: string }): Promise<DailyInventoryReport> => {
    const response = await apiClient.get(API_ROUTES.INGREDIENTS.DAILY_REPORT, {
      params,
    })
    return response.data
  },

  closeDay: async (data: CloseDayRequest): Promise<CloseDayResponse> => {
    const response = await apiClient.post(API_ROUTES.INGREDIENTS.CLOSE_DAY, data)
    return response.data
  },
}
