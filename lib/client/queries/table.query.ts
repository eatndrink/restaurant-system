import type { Table, TableWithOrder, TableStatus } from "@/lib/shared/types/table.types"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import  apiClient  from "@/lib/client/api-client"
import { API_ROUTES } from "@/lib/shared/constants/routes"

// Keys for cache management
export const tableKeys = {
  all: ["tables"] as const,
  lists: () => [...tableKeys.all, "list"] as const,
  detail: (id: string) => [...tableKeys.all, "detail", id] as const,
}

// Fetch all tables
export function useTables() {
  return useQuery({
    queryKey: tableKeys.lists(),
    queryFn: async () => {
      const response = await apiClient.get<{ data: Table[] }>(API_ROUTES.TABLES.BASE)
      return response.data
    },
  })
}

// Fetch single table with current order
export function useTable(id: string) {
  return useQuery({
    queryKey: tableKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<{ data: TableWithOrder }>(API_ROUTES.TABLES.BY_ID(id))
      return response.data
    },
    enabled: !!id,
  })
}

// Update table status
export function useUpdateTableStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: TableStatus }) => {
      const response = await apiClient.patch<{ data: Table }>(
        API_ROUTES.TABLES.BY_ID(id),
        { status }
      )
      return response.data
    },
    onSuccess: (updatedTable) => {
      // Invalidate list to update grid
      queryClient.invalidateQueries({ queryKey: tableKeys.lists() })
      
      // Update individual table cache
      queryClient.invalidateQueries({ queryKey: tableKeys.detail(updatedTable.id) })
    },
  })
}
