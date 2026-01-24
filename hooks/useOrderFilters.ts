
import type { Order, OrderSortOption, OrderStatus } from "@/lib/shared/types"

import { useMemo } from "react"

// Local filter type for this hook's specific filter groupings
type LocalOrderStatusFilter = "all" | "in_progress" | "ready_to_served" | "waiting_payment"

interface UseOrderFiltersParams {
  orders: Order[]
  statusFilter: LocalOrderStatusFilter
  searchQuery: string
  sortBy: OrderSortOption
}

interface UseOrderFiltersReturn {
  filteredOrders: Order[]
  statusCounts: Record<LocalOrderStatusFilter, number>
}

const STATUS_FILTER_MAP: Record<LocalOrderStatusFilter, OrderStatus[]> = {
  all: ["PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED", "COMPLETED"],
  in_progress: ["PREPARING"],
  ready_to_served: ["READY"],
  waiting_payment: ["CONFIRMED", "SERVED"]
}

export function useOrderFilters({
  orders,
  statusFilter,
  searchQuery,
  sortBy
}: UseOrderFiltersParams): UseOrderFiltersReturn {
  const filteredAndSorted = useMemo(() => {
    let result = [...orders]

    // 1. Filter by status
    const allowedStatuses = STATUS_FILTER_MAP[statusFilter]
    if (statusFilter !== "all") {
      result = result.filter(order => allowedStatuses.includes(order.status))
    }

    // 2. Filter by search query (Order ID or Customer Name)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      result = result.filter(order => {
        const matchesOrderNumber = order.orderNumber.toLowerCase().includes(query)
        const matchesCustomerName = order.customerName?.toLowerCase().includes(query)
        return matchesOrderNumber || matchesCustomerName
      })
    }

    // 3. Sort
    switch (sortBy) {
      case "latest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        break
      case "type":
        result.sort((a, b) => a.type.localeCompare(b.type))
        break
    }

    return result
  }, [orders, statusFilter, searchQuery, sortBy])

  const statusCounts = useMemo(() => {
    return {
      all: orders.length,
      in_progress: orders.filter(o => STATUS_FILTER_MAP.in_progress.includes(o.status)).length,
      ready_to_served: orders.filter(o => STATUS_FILTER_MAP.ready_to_served.includes(o.status)).length,
      waiting_payment: orders.filter(o => STATUS_FILTER_MAP.waiting_payment.includes(o.status)).length
    }
  }, [orders])

  return {
    filteredOrders: filteredAndSorted,
    statusCounts
  }
}
