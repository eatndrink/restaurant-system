import type { MenuData } from '@/lib/shared/types/product.types'

import { useQuery } from '@tanstack/react-query'

import apiClient from '../api-client'


export const menuKeys = {
  all: ['menu'] as const,
  byTenant: (tenantId: string) => [...menuKeys.all, tenantId] as const,
}

export function useMenu(tenantId?: string) {
  return useQuery({
    queryKey: menuKeys.byTenant(tenantId || ''),
    queryFn: async () => {
      const response = await apiClient.get<MenuData>('/menu')
      return response.data
    },
    staleTime: 5 * 60 * 1000,
    enabled: !!tenantId
  })
}
