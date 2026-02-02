import type {
  Order,
  OrderQuery,
  CreateOrderRequest,
  CreateOrderWithPaymentRequest,
  UpdateOrderStatusRequest,
  UpdateOrderItemsRequest,
  ProcessPaymentRequest
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '../toast'

import { orderService } from '@/lib/client/services/order.service'


export const ORDER_QUERY_KEYS = {
  all: ['orders'] as const,
  lists: () => [...ORDER_QUERY_KEYS.all, 'list'] as const,
  list: (filters?: OrderQuery) => [...ORDER_QUERY_KEYS.lists(), filters] as const,
  details: () => [...ORDER_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...ORDER_QUERY_KEYS.details(), id] as const,
}

export function useOrders(filters?: OrderQuery) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.list(filters),
    queryFn: () => {
      // Default to today if no dates provided
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)

      const queryFilters: OrderQuery = {
        limit: 10000, // Fetch all for today
        startDate: filters?.startDate || today.toISOString(),
        endDate: filters?.endDate || endOfDay.toISOString(),
        ...filters
      }
      return orderService.getAll(queryFilters)
    },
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

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateOrderRequest) => orderService.create(data),
    onSuccess: (newOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      toast.success(`Order ${newOrder.orderNumber} created successfully`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create order')
    },
  })
}

export function useCreateOrderWithPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateOrderWithPaymentRequest) => orderService.createWithPayment(data),
    onSuccess: (newOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      toast.success(`Order ${newOrder.orderNumber} created and paid`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create order')
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderStatusRequest }) =>
      orderService.updateStatus(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ORDER_QUERY_KEYS.detail(id) })

      const previousOrder = queryClient.getQueryData<Order>(ORDER_QUERY_KEYS.detail(id))

      if (previousOrder) {
        queryClient.setQueryData<Order>(ORDER_QUERY_KEYS.detail(id), {
          ...previousOrder,
          status: data.status,
        })
      }

      return { previousOrder }
    },
    onSuccess: (updatedOrder, _variables, context) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)

      const previousStatus = context?.previousOrder?.status

      toast.success(
        'Order status updated',
        undefined,
        previousStatus ? {
          label: 'Undo',
          onClick: async () => {
            await orderService.updateStatus(updatedOrder.id, { status: previousStatus })
            queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.detail(updatedOrder.id) })
            toast.success('Status change undone')
          }
        } : undefined
      )
    },
    onError: (error: any, variables, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(ORDER_QUERY_KEYS.detail(variables.id), context.previousOrder)
      }
      toast.error(error.message || 'Failed to update order status')
    },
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
      toast.success('Order items updated')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update order items')
    },
  })
}

export function useProcessPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProcessPaymentRequest }) =>
      orderService.processPayment(id, data),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)
      toast.success('Payment processed successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to process payment')
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => orderService.cancel(id),
    onSuccess: (cancelledOrder) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(cancelledOrder.id), cancelledOrder)
      toast.success('Order cancelled')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to cancel order')
    },
  })
}
