import type { BusinessSessionListQuery, OpenSessionRequest } from '@/lib/shared/types'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'


import { sessionService } from '@/lib/client/services/session.service'
import { ORDER_QUERY_KEYS } from '@/lib/client/queries/order.query'
import { INGREDIENT_QUERY_KEYS } from '@/lib/client/queries/ingredient.query'
import { INVENTORY_LOG_QUERY_KEYS } from '@/lib/client/queries/inventory-log.query'
import { EXPENSE_QUERY_KEYS } from '@/lib/client/queries/expense.query'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

export const SESSION_QUERY_KEYS = {
  all: ['business-session'] as const,
  current: () => [...SESSION_QUERY_KEYS.all, 'current'] as const,
  closePreview: () => [...SESSION_QUERY_KEYS.all, 'close-preview'] as const,
  lists: () => [...SESSION_QUERY_KEYS.all, 'list'] as const,
  list: (params?: BusinessSessionListQuery) => [...SESSION_QUERY_KEYS.lists(), params] as const,
}

export function useCurrentSession(enabled = true) {
  return useQuery({
    queryKey: SESSION_QUERY_KEYS.current(),
    queryFn: () => sessionService.getCurrent(),
    enabled,
  })
}

export function useSessions(params?: BusinessSessionListQuery, enabled = true) {
  return useQuery({
    queryKey: SESSION_QUERY_KEYS.list(params),
    queryFn: () => sessionService.list(params),
    enabled,
  })
}

export function useSessionClosePreview(enabled = true) {
  return useQuery({
    queryKey: SESSION_QUERY_KEYS.closePreview(),
    queryFn: () => sessionService.getClosePreview(),
    enabled,
  })
}

export function useOpenSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload?: OpenSessionRequest) => sessionService.open(payload),
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: INGREDIENT_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ['cash-book'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      handleApiSuccess(session, 'Session opened successfully', 'Session Opened')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to open session')
    },
  })
}

export function useCloseSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => sessionService.close(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: INGREDIENT_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: EXPENSE_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: ['cash-book'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      handleApiSuccess(
        result,
        `Session closed for ${result.businessDate} with ${result.itemCount} ingredients`,
        'Session Closed'
      )
    },
    onError: (error) => {
      handleApiError(error, 'Failed to close session')
    },
  })
}
