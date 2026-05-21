import { useQuery, useMutation } from '@tanstack/react-query'

import { displayClientService } from '@/lib/client/services/display.service'

export const DISPLAY_QUERY_KEYS = {
  all: ['display'] as const,
  orders: () => [...DISPLAY_QUERY_KEYS.all, 'orders'] as const,
}

export function useDisplayOrders(enabled = true) {
  return useQuery({
    queryKey: DISPLAY_QUERY_KEYS.orders(),
    queryFn: () => displayClientService.getOrders(),
    enabled,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  })
}

export function useDisplayLogin() {
  return useMutation({
    mutationFn: ({ outletCode, displayPin }: { outletCode: string; displayPin: string }) =>
      displayClientService.login(outletCode, displayPin),
  })
}
