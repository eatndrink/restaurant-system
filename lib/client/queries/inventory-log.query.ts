import type { InventoryLogsQuery, CloseDayRequest } from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { inventoryLogService } from '@/lib/client/services/inventory-log.service'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'
import { INGREDIENT_QUERY_KEYS } from '@/lib/client/queries/ingredient.query'

export const INVENTORY_LOG_QUERY_KEYS = {
  all: ['inventory-logs'] as const,
  logs: (params?: InventoryLogsQuery) => [...INVENTORY_LOG_QUERY_KEYS.all, 'logs', params] as const,
  dailyReport: (params?: { date?: string; sessionId?: string }) =>
    [...INVENTORY_LOG_QUERY_KEYS.all, 'daily-report', params] as const,
}

export function useInventoryLogs(params?: InventoryLogsQuery, enabled = true) {
  return useQuery({
    queryKey: INVENTORY_LOG_QUERY_KEYS.logs(params),
    queryFn: () => inventoryLogService.getLogs(params),
    enabled,
  })
}

export function useDailyInventoryReport(params?: { date?: string; sessionId?: string }, enabled = true) {
  return useQuery({
    queryKey: INVENTORY_LOG_QUERY_KEYS.dailyReport(params),
    queryFn: () => inventoryLogService.getDailyReport(params),
    enabled,
  })
}

export function useCloseDay() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CloseDayRequest) => inventoryLogService.closeDay(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: INGREDIENT_QUERY_KEYS.all })
      handleApiSuccess(result, `Business day closed with ${result.itemCount} ingredients`, 'Day Closed')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Close Day')
    },
  })
}
