import type { DashboardOverview } from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const dashboardService = {
  async getOverview(): Promise<DashboardOverview> {
    const response = await apiClient.get(API_ROUTES.DASHBOARD)
    return response.data
  },
}
