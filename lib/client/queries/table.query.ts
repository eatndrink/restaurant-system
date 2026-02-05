import type { Table, TableStatus, CreateTableRequest, UpdateTableRequest } from "@/lib/shared/types"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import { tableService } from "@/lib/client/services/table.service"
import { useOptimisticMutation } from "@/lib/client/hooks/use-optimistic-mutation"
import { handleApiError, handleApiSuccess } from "@/lib/client/utils/error-handler"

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
  return useOptimisticMutation<Table, { id: string; status: TableStatus }, Table>({
    mutationFn: ({ id, status }) => tableService.updateStatus(id, status),
    queryKey: (variables) => TABLE_QUERY_KEYS.detail(variables.id),
    optimisticUpdateFn: (variables, previousData) => ({
      ...previousData,
      status: variables.status
    }),
    successMessage: 'Table status updated',
    errorMessage: 'Failed to update table status',
    undoDelay: 5000,
    generateActionId: (variables) => `table-status-${variables.id}`
  })
}

export function useCreateTable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTableRequest) => tableService.create(data),
    onSuccess: (table) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      handleApiSuccess(table, `Table ${table.number} has been successfully created`, 'Table Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Table')
    },
  })
}

export function useUpdateTable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTableRequest }) =>
      tableService.update(id, data),
    onSuccess: (table) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      handleApiSuccess(table, `Table ${table.number} has been successfully updated`, 'Table Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Table')
    },
  })
}

export function useDeleteTable() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tableService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      handleApiSuccess(null, 'Table has been successfully deleted', 'Table Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Table')
    },
  })
}
