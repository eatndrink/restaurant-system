import type {
  ReportCategory,
  CreateReportCategoryRequest,
  UpdateReportCategoryRequest,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const reportCategoryService = {
  getAll: async (): Promise<ReportCategory[]> => {
    const response = await apiClient.get(API_ROUTES.REPORT_CATEGORIES.BASE)
    return response.data
  },

  create: async (data: CreateReportCategoryRequest): Promise<ReportCategory> => {
    const response = await apiClient.post(API_ROUTES.REPORT_CATEGORIES.BASE, data)
    return response.data
  },

  update: async (id: string, data: UpdateReportCategoryRequest): Promise<ReportCategory> => {
    const response = await apiClient.patch(API_ROUTES.REPORT_CATEGORIES.BY_ID(id), data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.REPORT_CATEGORIES.BY_ID(id))
  },
}
