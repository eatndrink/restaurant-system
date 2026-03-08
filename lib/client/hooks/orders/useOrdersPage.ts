import type { Order, OrderStatusFilter, OrderSortOption } from "@/lib/shared/types"

import { useEffect, useMemo, useState } from "react"

interface UseOrdersPageOptions {
  orders: Order[] | undefined
  availableStatuses?: OrderStatusFilter[]
}

export function useOrdersPage({ orders, availableStatuses }: UseOrdersPageOptions) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatusFilter>("all")
  const [sortBy, setSortBy] = useState<OrderSortOption>("latest")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (
      selectedStatus !== "all" &&
      availableStatuses &&
      !availableStatuses.includes(selectedStatus)
    ) {
      setSelectedStatus("all")
    }
  }, [availableStatuses, selectedStatus])

  const filteredOrders = useMemo(() => {
    if (!orders) return []

    return orders.filter((order) => {
      if (selectedStatus !== "all" && order.status !== selectedStatus) {
        return false
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchOrderNumber = order.orderNumber.toLowerCase().includes(query)
        const matchCustomer = order.customerName?.toLowerCase().includes(query)
        const matchTable = order.tableNumber?.toLowerCase().includes(query)

        return matchOrderNumber || matchCustomer || matchTable
      }

      return true
    })
  }, [orders, selectedStatus, searchQuery])

  const sortedOrders = useMemo(() => {
    const sorted = [...filteredOrders]

    switch (sortBy) {
      case "latest":
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      case "oldest":
        return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      case "type":
        return sorted.sort((a, b) => a.type.localeCompare(b.type))
      default:
        return sorted
    }
  }, [filteredOrders, sortBy])

  const statusCounts = useMemo(() => {
    if (!orders) return { all: 0 }

    const counts: Record<string, number> = {
      all: orders.length
    }

    orders.forEach((order) => {
      const status = order.status
      counts[status] = (counts[status] || 0) + 1
    })

    return counts
  }, [orders])

  return {
    selectedStatus,
    sortBy,
    searchQuery,
    sortedOrders,
    statusCounts,
    setSelectedStatus,
    setSortBy,
    setSearchQuery,
  }
}
