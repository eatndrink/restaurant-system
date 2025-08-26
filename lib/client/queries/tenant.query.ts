import { useQuery } from '@tanstack/react-query'

import { tenantService } from '../services'

// Query Keys
export const tenantKeys = {
  all: ['tenants'] as const,
}

// Queries
export function useTenants() {
  return useQuery({
    queryKey: tenantKeys.all,
    queryFn: tenantService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
