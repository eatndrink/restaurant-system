import type { Table, TableStatus } from "@/lib/shared/types/table.types"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import { tableService } from "@/lib/client/services/table.service"
import { toast } from "@/lib/client/toast"

export const TABLE_QUERY_KEYS = {
  all: ["tables"] as const,
  lists: () => [...TABLE_QUERY_KEYS.all, "list"] as const,
  details: () => [...TABLE_QUERY_KEYS.all, "detail"] as const,
  detail: (id: string) => [...TABLE_QUERY_KEYS.details(), id] as const,
}

export function useTables() {
  return useQuery({
    queryKey: TABLE_QUERY_KEYS.lists(),
    queryFn: () => tableService.getAll(),
  })
}

export function useTable(id: string) {
  return useQuery({
    queryKey: TABLE_QUERY_KEYS.detail(id),
    queryFn: () => tableService.getById(id),
    enabled: !!id,
  })
}

export function useUpdateTableStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TableStatus }) =>
      tableService.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: TABLE_QUERY_KEYS.detail(id) })

      const previousTable = queryClient.getQueryData<Table>(TABLE_QUERY_KEYS.detail(id))

      if (previousTable) {
        queryClient.setQueryData<Table>(TABLE_QUERY_KEYS.detail(id), {
          ...previousTable,
          status,
        })
      }

      return { previousTable }
    },
    onSuccess: (updatedTable, _variables, context) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      queryClient.setQueryData(TABLE_QUERY_KEYS.detail(updatedTable.id), updatedTable)

      const previousStatus = context?.previousTable?.status

      toast.success(
        'Table status updated',
        undefined,
        previousStatus ? {
          label: 'Undo',
          onClick: async () => {
            await tableService.updateStatus(updatedTable.id, previousStatus)
            queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.detail(updatedTable.id) })
            toast.success('Status change undone')
          }
        } : undefined
      )
    },
    onError: (error: any, variables, context) => {
      if (context?.previousTable) {
        queryClient.setQueryData(TABLE_QUERY_KEYS.detail(variables.id), context.previousTable)
      }
      toast.error(error.message || 'Failed to update table status')
    },
  })
}
