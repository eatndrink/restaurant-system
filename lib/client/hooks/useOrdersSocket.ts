import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { connectSocket } from "@/lib/client/socket"
import { ORDER_QUERY_KEYS } from "@/lib/client/queries/order.query"
import { toast } from "@/lib/client/toast"
import { logger } from "@/lib/shared/utils/logger"

export function useOrdersSocket(tenantId?: string) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!tenantId) return

    // Connect to socket (assuming we might need auth token later, passing empty for now or handling in socket.ts)
    // In a real app, we'd pass the auth token here.
    const socket = connectSocket()

    // Join tenant room
    socket.emit("join:tenant", { tenantId })
    logger.info(`Joined socket room for tenant: ${tenantId}`)

    // Listen for order events
    const handleOrderUpdate = (data: any) => {
      logger.info("Socket: Order update received", data)
      
      // Invalidate list queries to refresh the main list
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })

      // If specific order ID is provided, invalidate that detail
      if (data.orderId) {
        queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.detail(data.orderId) })
      }

      // Show toast
      const action = data.action || "updated"
      toast.info(`Order ${action}`)
    }

    socket.on("order:created", handleOrderUpdate)
    socket.on("order:updated", handleOrderUpdate)
    socket.on("order:cancelled", handleOrderUpdate)

    return () => {
      socket.off("order:created", handleOrderUpdate)
      socket.off("order:updated", handleOrderUpdate)
      socket.off("order:cancelled", handleOrderUpdate)
      socket.emit("leave:tenant", { tenantId })
      // We might not want to fully disconnect if other components use it, 
      // but for now, this page is the main user. 
      // Let's keep the connection open but leave the room.
    }
  }, [tenantId, queryClient])
}
