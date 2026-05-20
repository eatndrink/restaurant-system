"use client"

import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { connectSocket, getSocket } from "@/lib/client/socket"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { logger } from "@/lib/shared/utils/logger"

export function useSocket() {
  const { isAuthenticated, currentTenant, socketToken, tenantSettings } = useAuthStore()
  const queryClient = useQueryClient()
  const [isConnected, setIsConnected] = useState(false)
  const joinedRoomRef = useRef<string | null>(null)

  const realtimeEnabled = tenantSettings?.enableRealtimeOrders ?? false

  useEffect(() => {
    if (!isAuthenticated || !currentTenant?.id || !socketToken || !realtimeEnabled) return

    const socket = connectSocket(socketToken)
    const tenantId = currentTenant.id

    function joinRoom() {
      socket.emit("join:tenant", { tenantId })
      joinedRoomRef.current = tenantId
      logger.info(`Joined socket room for tenant: ${tenantId}`)
    }

    function handleConnect() {
      setIsConnected(true)
      joinRoom()
    }

    function handleDisconnect() {
      setIsConnected(false)
      joinedRoomRef.current = null
    }

    function handleReconnect() {
      setIsConnected(true)
      joinRoom()
      queryClient.invalidateQueries()
      logger.info("Socket reconnected — invalidated all queries")
    }

    socket.on("connect", handleConnect)
    socket.on("disconnect", handleDisconnect)
    socket.io.on("reconnect", handleReconnect)

    // If already connected (e.g., hot reload or Strict Mode remount), join room
    if (socket.connected) {
      setIsConnected(true)
      joinRoom()
    }

    return () => {
      socket.off("connect", handleConnect)
      socket.off("disconnect", handleDisconnect)
      socket.io.off("reconnect", handleReconnect)

      // Leave the room but do NOT disconnect the socket.
      // The socket is a singleton — disconnecting it here would break
      // React Strict Mode (dev) which unmounts+remounts effects.
      if (joinedRoomRef.current) {
        socket.emit("leave:tenant", { tenantId: joinedRoomRef.current })
        joinedRoomRef.current = null
      }
    }
  }, [isAuthenticated, currentTenant?.id, socketToken, realtimeEnabled, queryClient])

  // Disconnect only on actual logout
  useEffect(() => {
    if (!isAuthenticated) {
      const socket = getSocket()
      if (socket.connected) {
        socket.disconnect()
        logger.info("Socket disconnected on logout")
      }
    }
  }, [isAuthenticated])

  return { isConnected }
}
