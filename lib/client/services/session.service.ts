import type { BusinessSessionSummary, CloseSessionResponse } from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const sessionService = {
  async getCurrent(): Promise<BusinessSessionSummary | null> {
    const response = await apiClient.get(API_ROUTES.SESSIONS.CURRENT)
    return response.data
  },

  async open(): Promise<BusinessSessionSummary> {
    const response = await apiClient.post(API_ROUTES.SESSIONS.OPEN)
    return response.data
  },

  async close(): Promise<CloseSessionResponse> {
    const response = await apiClient.post(API_ROUTES.SESSIONS.CLOSE)
    return response.data
  },
}
