import type {
  CreateReportCategoryRequest,
  UpdateReportCategoryRequest,
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { reportCategoryService } from '@/lib/client/services/report-category.service'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

export const REPORT_CATEGORY_QUERY_KEYS = {
  all: ['report-categories'] as const,
}

export function useReportCategories() {
  return useQuery({
    queryKey: REPORT_CATEGORY_QUERY_KEYS.all,
    queryFn: () => reportCategoryService.getAll(),
  })
}

export function useCreateReportCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateReportCategoryRequest) => reportCategoryService.create(data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: REPORT_CATEGORY_QUERY_KEYS.all })
      handleApiSuccess(category, `Category "${category.name}" created`, 'Report Category Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Report Category')
    },
  })
}

export function useUpdateReportCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateReportCategoryRequest }) =>
      reportCategoryService.update(id, data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: REPORT_CATEGORY_QUERY_KEYS.all })
      handleApiSuccess(category, `Category "${category.name}" updated`, 'Report Category Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Report Category')
    },
  })
}

export function useDeleteReportCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => reportCategoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORT_CATEGORY_QUERY_KEYS.all })
      handleApiSuccess(null, 'Report category has been deleted', 'Report Category Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Report Category')
    },
  })
}
