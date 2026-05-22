'use client'

import type { DisplayOrder } from '@/lib/shared/types'
import type { OrderEventPayload } from '@/lib/shared/types/socket.types'

import { useEffect, useRef, useCallback, useState } from 'react'
import { io, Socket } from 'socket.io-client'

import { useDisplayAuthStore } from '@/lib/client/stores/display-auth.store'
import { playReadyChime, announceOrderReady } from '@/lib/client/utils/display-sound'
import { formatTokenNumber } from '@/lib/shared/utils/display.utils'
import { logger } from '@/lib/shared/utils/logger'

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'
const COMPLETING_FADE_MS = 3000

interface DisplayOrderState extends DisplayOrder {
  completing?: boolean
}

const DISPLAY_ORDER_TYPES = new Set(['DINE_IN', 'TAKEAWAY'])

export function useDisplaySocket(initialOrders: DisplayOrder[]) {
  const { displayToken, tenantId } = useDisplayAuthStore()
  const socketRef = useRef<Socket | null>(null)
  const [orders, setOrders] = useState<DisplayOrderState[]>(initialOrders)

  // Sync initial orders when they change (e.g., from API refetch)
  useEffect(() => {
    setOrders((prev) => {
      // Only update if we don't have local state yet or the initial data has changed
      if (prev.length === 0 && initialOrders.length > 0) {
        return initialOrders
      }
      return prev
    })
  }, [initialOrders])

  const handleOrderCreated = useCallback((payload: OrderEventPayload) => {
    const { order } = payload
    if (!DISPLAY_ORDER_TYPES.has(order.type)) return

    logger.info('Display: order created', order.sessionSequence)

    setOrders((prev) => {
      if (prev.some((o) => o.id === order.id)) return prev
      return [
        ...prev,
        {
          id: order.id,
          sessionSequence: order.sessionSequence ?? 0,
          status: order.status,
          type: order.type,
          estimatedPrepTime: order.estimatedPrepTime,
          createdAt: order.createdAt,
        },
      ]
    })
  }, [])

  const handleOrderUpdated = useCallback((payload: OrderEventPayload) => {
    const { order } = payload
    if (!DISPLAY_ORDER_TYPES.has(order.type)) return

    logger.info('Display: order updated', order.sessionSequence, order.status)

    if (order.status === 'READY') {
      // Move to ready and trigger audio
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: 'READY', completing: false } : o
        )
      )

      const token = formatTokenNumber(order.sessionSequence)
      playReadyChime()
      setTimeout(() => announceOrderReady(token), 600)
    } else if (order.status === 'COMPLETED') {
      // Flash-then-fade: mark as completing, remove after delay
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, completing: true } : o
        )
      )
      setTimeout(() => {
        setOrders((prev) => prev.filter((o) => o.id !== order.id))
      }, COMPLETING_FADE_MS)
    } else if (order.status === 'CONFIRMED') {
      // Update in place (e.g., items/metadata updated while still preparing)
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: 'CONFIRMED' } : o
        )
      )
    }
  }, [])

  const handleOrderCancelled = useCallback((payload: OrderEventPayload) => {
    logger.info('Display: order cancelled', payload.order.sessionSequence)
    setOrders((prev) => prev.filter((o) => o.id !== payload.order.id))
  }, [])

  const handleOrderPayment = useCallback((payload: OrderEventPayload) => {
    const { order } = payload
    // If payment completes the order (postpay), remove it
    if (order.status === 'COMPLETED') {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, completing: true } : o
        )
      )
      setTimeout(() => {
        setOrders((prev) => prev.filter((o) => o.id !== order.id))
      }, COMPLETING_FADE_MS)
    }
  }, [])

  useEffect(() => {
    if (!displayToken || !tenantId) return

    const socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      auth: { token: displayToken },
    })

    socket.on('connect', () => {
      logger.info('Display socket connected:', socket.id)
      socket.emit('join:tenant', { tenantId })
    })

    socket.on('disconnect', (reason) => {
      logger.info('Display socket disconnected:', reason)
    })

    socket.on('connect_error', (err) => {
      logger.error('Display socket error:', err.message)
    })

    socket.on('order:created' as any, handleOrderCreated)
    socket.on('order:updated' as any, handleOrderUpdated)
    socket.on('order:cancelled' as any, handleOrderCancelled)
    socket.on('order:payment' as any, handleOrderPayment)

    socket.connect()
    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [displayToken, tenantId, handleOrderCreated, handleOrderUpdated, handleOrderCancelled, handleOrderPayment])

  const preparingOrders = orders.filter(
    (o) => o.status === 'CONFIRMED' && !o.completing
  )
  const readyOrders = orders.filter(
    (o) => o.status === 'READY' || o.completing
  )

  return { preparingOrders, readyOrders }
}
