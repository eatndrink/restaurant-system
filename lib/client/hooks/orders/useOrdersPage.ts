import type { Order, OrderType, OrderStatusFilter, OrderSortOption, PaymentStatusFilter } from "@/lib/shared/types"

import { useEffect, useMemo, useState } from "react"

interface UseOrdersPageOptions {
  orders: Order[] | undefined
  availableStatuses?: OrderStatusFilter[]
}

export function useOrdersPage({ orders, availableStatuses }: UseOrdersPageOptions) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatusFilter>("all")
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatusFilter>("all")
  const [selectedType, setSelectedType] = useState<OrderType | "all">("all")
  const [selectedStaff, setSelectedStaff] = useState<string>("all")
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

  const staffOptions = useMemo(() => {
    if (!orders) return []
    const names = new Set<string>()
    orders.forEach((order) => {
      if (order.createdByName) names.add(order.createdByName)
      if (order.responsibleUserName) names.add(order.responsibleUserName)
    })
    return Array.from(names).sort()
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (!orders) return []

    return orders.filter((order) => {
      if (selectedStatus !== "all" && order.status !== selectedStatus) {
        return false
      }

      if (selectedType !== "all" && order.type !== selectedType) {
        return false
      }

      if (selectedPaymentStatus !== "all" && order.paymentStatus !== selectedPaymentStatus) {
        return false
      }

      if (selectedStaff !== "all") {
        if (order.createdByName !== selectedStaff && order.responsibleUserName !== selectedStaff) {
          return false
        }
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          order.orderNumber.toLowerCase().includes(query) ||
          order.customerName?.toLowerCase().includes(query) ||
          order.customerPhone?.toLowerCase().includes(query) ||
          order.tableNumber?.toLowerCase().includes(query) ||
          order.createdByName?.toLowerCase().includes(query) ||
          order.responsibleUserName?.toLowerCase().includes(query)
        )
      }

      return true
    })
  }, [orders, selectedStatus, selectedType, selectedPaymentStatus, selectedStaff, searchQuery])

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

  const paymentStatusCounts = useMemo(() => {
    if (!orders) return { all: 0 }

    const counts: Record<string, number> = {
      all: orders.length
    }

    orders.forEach((order) => {
      counts[order.paymentStatus] = (counts[order.paymentStatus] || 0) + 1
    })

    return counts
  }, [orders])

  return {
    selectedStatus,
    selectedType,
    selectedPaymentStatus,
    selectedStaff,
    sortBy,
    searchQuery,
    sortedOrders,
    statusCounts,
    paymentStatusCounts,
    staffOptions,
    setSelectedStatus,
    setSelectedType,
    setSelectedPaymentStatus,
    setSelectedStaff,
    setSortBy,
    setSearchQuery,
  }
}
