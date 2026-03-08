import type {
  BusinessSessionSummary,
  CloseSessionResponse,
  SessionCloseGuard,
  BusinessSessionListItem,
  BusinessSessionListQuery,
  OpenSessionRequest,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const sessionService = {
  async list(params?: BusinessSessionListQuery): Promise<BusinessSessionListItem[]> {
    const response = await apiClient.get(API_ROUTES.SESSIONS.BASE, { params })
    return response.data
  },

  async getCurrent(): Promise<BusinessSessionSummary | null> {
    const response = await apiClient.get(API_ROUTES.SESSIONS.CURRENT)
    return response.data
  },

  async getClosePreview(): Promise<SessionCloseGuard> {
    const response = await apiClient.get(API_ROUTES.SESSIONS.CLOSE_PREVIEW)
    return response.data
  },

  async open(payload?: OpenSessionRequest): Promise<BusinessSessionSummary> {
    const response = await apiClient.post(API_ROUTES.SESSIONS.OPEN, payload)
    return response.data
  },

  async close(): Promise<CloseSessionResponse> {
    const response = await apiClient.post(API_ROUTES.SESSIONS.CLOSE)
    return response.data
  },
}
