import type { WorkflowRuntimeConfig } from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const workflowService = {
  async getConfig(): Promise<WorkflowRuntimeConfig> {
    const response = await apiClient.get(API_ROUTES.WORKFLOW)
    return response.data
  },
}
