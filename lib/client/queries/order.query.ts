import type {
  AssignableOrderStaff,
  Order,
  OrderQuery,
  CreateOrderRequest,
  CreateOrderWithPaymentRequest,
  UpdateOrderStatusRequest,
  UpdateOrderItemsRequest,
  UpdateOrderMetadataRequest,
  UpdateOrderResponsibleUserRequest,
  ProcessPaymentRequest
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '../toast'

import { orderService } from '@/lib/client/services/order.service'
import { useOptimisticMutation } from '@/lib/client/hooks/use-optimistic-mutation'
import { TABLE_QUERY_KEYS } from '@/lib/client/queries/table.query'
import { handleApiError } from '@/lib/client/utils/error-handler'
import { ORDER_STATUS_LABELS } from '@/lib/shared/constants/order.constants'

async function refreshTableAvailability(queryClient: ReturnType<typeof useQueryClient>) {
  await queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
  await queryClient.refetchQueries({ queryKey: TABLE_QUERY_KEYS.lists(), type: 'all' })
}

export const ORDER_QUERY_KEYS = {
  all: ['orders'] as const,
  lists: () => [...ORDER_QUERY_KEYS.all, 'list'] as const,
  list: (filters?: OrderQuery) => [...ORDER_QUERY_KEYS.lists(), filters] as const,
  details: () => [...ORDER_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...ORDER_QUERY_KEYS.details(), id] as const,
  assignableStaff: () => [...ORDER_QUERY_KEYS.all, 'assignable-staff'] as const,
}

export function useOrders(filters?: OrderQuery, enabled = true) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.list(filters),
    queryFn: () => orderService.getAll(filters),
    enabled,
    staleTime: 1000 * 60, // 1 minute stale time as we'll use sockets for updates
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.detail(id),
    queryFn: () => orderService.getById(id),
    enabled: !!id,
  })
}

export function useAssignableOrderStaff(enabled = true) {
  return useQuery<AssignableOrderStaff[]>({
    queryKey: ORDER_QUERY_KEYS.assignableStaff(),
    queryFn: () => orderService.getAssignableStaff(),
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateOrderRequest) => orderService.create(data),
    onSuccess: async (newOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      await refreshTableAvailability(queryClient)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(`Order ${newOrder.orderNumber} created successfully`)
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to create order')
    },
  })
}

export function useCreateOrderWithPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateOrderWithPaymentRequest) => orderService.createWithPayment(data),
    onSuccess: async (newOrder, variables) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      await refreshTableAvailability(queryClient)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(
        variables.prepay
          ? `Order ${newOrder.orderNumber} created and prepaid`
          : `Order ${newOrder.orderNumber} created and paid`
      )
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to create order')
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useOptimisticMutation<Order, { id: string; data: UpdateOrderStatusRequest }, Order>({
    mutationFn: ({ id, data }) => orderService.updateStatus(id, data),
    queryKey: (variables) => ORDER_QUERY_KEYS.detail(variables.id),
    optimisticUpdateFn: (variables, previousData) => ({
      ...previousData,
      status: variables.data.status
    }),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    successMessage: (_data, variables) => `Order status updated to ${ORDER_STATUS_LABELS[variables.data.status]}`,
    errorMessage: `Failed to update order status`,
    undoDelay: 5000,
    generateActionId: (variables) => `order-status-${variables.id}`
  })
}

export function useUpdateOrderItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderItemsRequest }) =>
      orderService.updateItems(id, data),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Order items updated')
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to update order items')
    },
  })
}

export function useUpdateOrderMetadata() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderMetadataRequest }) =>
      orderService.updateMetadata(id, data),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Order info updated')
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to update order info')
    },
  })
}

export function useUpdateOrderResponsibleUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderResponsibleUserRequest }) =>
      orderService.updateResponsibleUser(id, data),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Responsible staff updated')
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to update responsible staff')
    },
  })
}

export function useProcessPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProcessPaymentRequest }) =>
      orderService.processPayment(id, data),
    onSuccess: (updatedOrder, variables) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(
        variables.data.prepay
          ? 'Prepayment recorded successfully'
          : 'Payment processed successfully'
      )
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to process payment')
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => orderService.cancel(id),
    onSuccess: (cancelledOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(cancelledOrder.id), cancelledOrder)
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      const hadPayment = cancelledOrder.paidAmount != null && cancelledOrder.paidAmount > 0
      if (hadPayment) {
        toast.success('Order cancelled — prepayment voided, refund may be required')
      } else {
        toast.success('Order cancelled')
      }
    },
    onError: (error: any) => {
      handleApiError(error, 'Failed to cancel order')
    },
  })
}
