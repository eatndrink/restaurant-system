import { useQuery } from '@tanstack/react-query'

import { dashboardService } from '@/lib/client/services/dashboard.service'

export const DASHBOARD_QUERY_KEYS = {
  all: ['dashboard'] as const,
  overview: () => [...DASHBOARD_QUERY_KEYS.all, 'overview'] as const,
}

export function useDashboardOverview(enabled = true) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.overview(),
    queryFn: () => dashboardService.getOverview(),
    enabled,
    staleTime: 1000 * 60,
  })
}
