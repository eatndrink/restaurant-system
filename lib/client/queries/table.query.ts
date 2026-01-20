import { useQuery } from '@tanstack/react-query'

import { tableService } from '@/lib/client/services/table.service'

export const TABLE_QUERY_KEYS = {
  all: ['tables'] as const,
  list: () => [...TABLE_QUERY_KEYS.all, 'list'] as const,
}

export function useTables() {
  return useQuery({
    queryKey: TABLE_QUERY_KEYS.list(),
    queryFn: () => tableService.getAll(),
    staleTime: 30000,
  })
}
