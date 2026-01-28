import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { supabase } from "@/lib/client/supabase"
import { ORDER_QUERY_KEYS } from "@/lib/client/queries/order.query"
import { toast } from "@/lib/client/toast"
import { logger } from "@/lib/shared/utils/logger"

/**
 * Subscribe to realtime order updates for a specific tenant
 * Automatically invalidates React Query cache when orders change
 */
export function useOrdersRealtime(tenantId: string | null | undefined) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!tenantId) {
      logger.debug("useOrdersRealtime: No tenantId provided, skipping subscription")
      return
    }

    logger.info("useOrdersRealtime: Setting up realtime subscription for tenant:", tenantId)

    const channel = supabase
      .channel(`orders:${tenantId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `tenantId=eq.${tenantId}`
        },
        (payload) => {
          logger.info("useOrdersRealtime: Received realtime event:", payload.eventType, payload.new)

          // Invalidate all order lists for this tenant
          queryClient.invalidateQueries({
            queryKey: ORDER_QUERY_KEYS.lists()
          })

          // If we have a specific order ID, invalidate that detail query too
          if (payload.new && typeof payload.new === "object" && "id" in payload.new) {
            const orderId = (payload.new as { id: string }).id
            queryClient.invalidateQueries({
              queryKey: ORDER_QUERY_KEYS.detail(orderId)
            })
          }

          // Show toast notification based on event type
          if (payload.eventType === "INSERT") {
            toast.info("New order received")
          } else if (payload.eventType === "UPDATE") {
            toast.info("Order updated")
          } else if (payload.eventType === "DELETE") {
            toast.info("Order deleted")
          }
        }
      )
      .subscribe((status) => {
        logger.info("useOrdersRealtime: Subscription status:", status)
      })

    // Cleanup subscription on unmount
    return () => {
      logger.info("useOrdersRealtime: Cleaning up realtime subscription")
      supabase.removeChannel(channel)
    }
  }, [tenantId, queryClient])
}
