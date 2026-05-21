import type { DisplayAuthResponse, DisplayOrder } from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const displayClientService = {
  login: async (outletCode: string, displayPin: string): Promise<DisplayAuthResponse> => {
    const response = await apiClient.post(API_ROUTES.DISPLAY.LOGIN, { outletCode, displayPin })
    return response.data
  },

  getOrders: async (): Promise<{ orders: DisplayOrder[]; tenantName: string }> => {
    const response = await apiClient.get(API_ROUTES.DISPLAY.ORDERS)
    return response.data
  },

  verify: async (): Promise<{ tenantId: string; tenantName: string }> => {
    const response = await apiClient.get(API_ROUTES.DISPLAY.VERIFY)
    return response.data
  },
}
