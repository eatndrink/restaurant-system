"use client"

import type { Order, OrderEventPayload } from "@/lib/shared/types"

import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useSocketEvent } from "./useSocketEvent"

import { useAuthStore } from "@/lib/client/stores/auth.store"
import { useSoundPreferences } from "@/lib/client/stores/sound-preferences.store"
import { useOrderActivityStore } from "@/lib/client/stores/order-activity.store"
import { playNotificationSound } from "@/lib/client/utils/sound"
import { toast } from "@/lib/client/toast"
import { ORDER_QUERY_KEYS } from "@/lib/client/queries/order.query"
import { TABLE_QUERY_KEYS } from "@/lib/client/queries/table.query"
import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"
import { logger } from "@/lib/shared/utils/logger"

function formatToastMessage(payload: OrderEventPayload): string {
  const { actorName, action, order } = payload
  const orderLabel = `Order #${order.orderNumber}`

  switch (action) {
    case 'created':
      return `${actorName} created ${orderLabel}`
    case 'status_updated':
      return `${actorName} moved ${orderLabel} to ${ORDER_STATUS_LABELS[order.status] ?? order.status}`
    case 'items_updated':
      return `${actorName} updated items on ${orderLabel}`
    case 'metadata_updated':
      return `${actorName} updated info on ${orderLabel}`
    case 'payment_processed':
      return `${actorName} processed payment for ${orderLabel}`
    case 'cancelled':
      return `${actorName} cancelled ${orderLabel}`
    default:
      return `${actorName} updated ${orderLabel}`
  }
}

function updateOrderInList(
  oldData: { orders: Order[]; pagination?: any } | undefined,
  updatedOrder: Order
): { orders: Order[]; pagination?: any } | undefined {
  if (!oldData?.orders) return oldData
  return {
    ...oldData,
    orders: oldData.orders.map((o) =>
      o.id === updatedOrder.id ? updatedOrder : o
    ),
  }
}

function prependOrderToList(
  oldData: { orders: Order[]; pagination?: any } | undefined,
  newOrder: Order
): { orders: Order[]; pagination?: any } | undefined {
  if (!oldData) return { orders: [newOrder] }
  return {
    ...oldData,
    orders: [newOrder, ...oldData.orders],
  }
}

export function useOrdersSocket() {
  const queryClient = useQueryClient()
  const { user, hasPermission } = useAuthStore()
  const canViewAllOrders = hasPermission('orders', 'viewAll')
  const soundPrefs = useSoundPreferences()
  const markChanged = useOrderActivityStore((s) => s.markChanged)

  const handleOrderCreated = useCallback(
    (payload: OrderEventPayload) => {
      logger.info("Socket: order:created", payload.order.orderNumber)

      // Skip if user can't view this order (not theirs and no viewAll permission)
      const isOwnOrder = payload.order.createdById === user?.id
      if (!canViewAllOrders && !isOwnOrder) return

      // Inject into list caches
      queryClient.setQueriesData<{ orders: Order[]; pagination?: any }>(
        { queryKey: ORDER_QUERY_KEYS.lists() },
        (old) => prependOrderToList(old, payload.order)
      )

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })

      // Skip notification for self
      if (payload.actorId === user?.id) return

      markChanged(payload.order.id, payload.action, payload.actorName)
      toast.info(formatToastMessage(payload))

      if (soundPrefs.enabled && soundPrefs.orderCreated) {
        playNotificationSound()
      }
    },
    [queryClient, user?.id, canViewAllOrders, markChanged, soundPrefs.enabled, soundPrefs.orderCreated]
  )

  const handleOrderUpdated = useCallback(
    (payload: OrderEventPayload) => {
      logger.info("Socket: order:updated", payload.order.orderNumber, payload.action)

      const isOwnOrder = payload.order.createdById === user?.id
      if (!canViewAllOrders && !isOwnOrder) return

      // Update in list caches
      queryClient.setQueriesData<{ orders: Order[]; pagination?: any }>(
        { queryKey: ORDER_QUERY_KEYS.lists() },
        (old) => updateOrderInList(old, payload.order)
      )

      // Update detail cache
      queryClient.setQueryData(
        ORDER_QUERY_KEYS.detail(payload.order.id),
        (old: any) => old ? { ...old, data: payload.order } : old
      )

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })

      if (payload.actorId === user?.id) return

      markChanged(payload.order.id, payload.action, payload.actorName)
      toast.info(formatToastMessage(payload))

      if (soundPrefs.enabled && soundPrefs.orderStatusChanged) {
        playNotificationSound()
      }
    },
    [queryClient, user?.id, canViewAllOrders, markChanged, soundPrefs.enabled, soundPrefs.orderStatusChanged]
  )

  const handleOrderCancelled = useCallback(
    (payload: OrderEventPayload) => {
      logger.info("Socket: order:cancelled", payload.order.orderNumber)

      const isOwnOrder = payload.order.createdById === user?.id
      if (!canViewAllOrders && !isOwnOrder) return

      queryClient.setQueriesData<{ orders: Order[]; pagination?: any }>(
        { queryKey: ORDER_QUERY_KEYS.lists() },
        (old) => updateOrderInList(old, payload.order)
      )

      queryClient.setQueryData(
        ORDER_QUERY_KEYS.detail(payload.order.id),
        (old: any) => old ? { ...old, data: payload.order } : old
      )

      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEYS.lists() })

      if (payload.actorId === user?.id) return

      markChanged(payload.order.id, payload.action, payload.actorName)
      toast.warning(formatToastMessage(payload))

      if (soundPrefs.enabled && soundPrefs.orderStatusChanged) {
        playNotificationSound()
      }
    },
    [queryClient, user?.id, canViewAllOrders, markChanged, soundPrefs.enabled, soundPrefs.orderStatusChanged]
  )

  const handleOrderPayment = useCallback(
    (payload: OrderEventPayload) => {
      logger.info("Socket: order:payment", payload.order.orderNumber)

      const isOwnOrder = payload.order.createdById === user?.id
      if (!canViewAllOrders && !isOwnOrder) return

      queryClient.setQueriesData<{ orders: Order[]; pagination?: any }>(
        { queryKey: ORDER_QUERY_KEYS.lists() },
        (old) => updateOrderInList(old, payload.order)
      )

      queryClient.setQueryData(
        ORDER_QUERY_KEYS.detail(payload.order.id),
        (old: any) => old ? { ...old, data: payload.order } : old
      )

      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['business-session', 'close-preview'] })

      if (payload.actorId === user?.id) return

      markChanged(payload.order.id, payload.action, payload.actorName)
      toast.success(formatToastMessage(payload))
    },
    [queryClient, user?.id, canViewAllOrders, markChanged]
  )

  useSocketEvent('order:created', handleOrderCreated)
  useSocketEvent('order:updated', handleOrderUpdated)
  useSocketEvent('order:cancelled', handleOrderCancelled)
  useSocketEvent('order:payment', handleOrderPayment)
}
