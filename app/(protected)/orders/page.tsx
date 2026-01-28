"use client"

import type { Order, OrderStatus, OrderStatusFilter, OrderSortOption, OrderQuery } from "@/lib/shared/types"

import { useState, useMemo } from "react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { useDisclosure } from "@heroui/use-disclosure"

import { OrdersPageHeader } from "@/components/orders/OrdersPageHeader"
import { OrderFilters } from "@/components/orders/OrderFilters"
import { OrderCard } from "@/components/orders/OrderCard"
import { CreateOrderDrawer } from "@/components/orders/create/CreateOrderDrawer"
import { useOrders } from "@/lib/client/queries/order.query"
import { useOrdersRealtime } from "@/lib/client/hooks/useOrdersRealtime"
import { useAuthStore } from "@/lib/client/stores/auth.store"

export default function OrdersPage() {
  const { currentTenant } = useAuthStore()
  const [selectedStatus, setSelectedStatus] = useState<OrderStatusFilter>("all")
  const [sortBy, setSortBy] = useState<OrderSortOption>("latest")
  const [searchQuery, setSearchQuery] = useState("")
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  // Subscribe to realtime order updates
  useOrdersRealtime(currentTenant?.id)

  // Build API filters
  const apiFilters = useMemo((): OrderQuery => {
    const filters: OrderQuery = {}

    // Only add status filter if not "all"
    if (selectedStatus !== "all") {
      filters.status = selectedStatus as OrderStatus
    }

    if (searchQuery) {
      filters.search = searchQuery
    }

    return filters
  }, [selectedStatus, searchQuery])

  // Fetch orders from API
  const { data, isLoading, error } = useOrders(apiFilters)

  // Client-side sorting
  const sortedOrders = useMemo(() => {
    if (!data?.orders) return []

    const orders = [...data.orders]

    switch (sortBy) {
      case "latest":
        return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      case "oldest":
        return orders.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      case "type":
        return orders.sort((a, b) => a.type.localeCompare(b.type))
      default:
        return orders
    }
  }, [data?.orders, sortBy])

  // Calculate status counts
  const statusCounts = useMemo(() => {
    if (!data?.orders) return { all: 0 }

    const counts: Record<string, number> = {
      all: data.orders.length
    }

    data.orders.forEach((order: Order) => {
      const status = order.status
      counts[status] = (counts[status] || 0) + 1
    })

    return counts
  }, [data?.orders])

  return (
    <div className="space-y-6">
      <OrdersPageHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateOrder={onOpen}
      />

      <CreateOrderDrawer
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      />

      <OrderFilters
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        sortBy={sortBy}
        onSortChange={setSortBy}
        statusCounts={statusCounts}
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" label="Loading orders..." variant="wave" />
        </div>
      ) : error ? (
        <Card radius="lg" shadow="sm">
          <CardBody className="p-6">
            <p className="text-danger text-center">Failed to load orders. Please try again.</p>
          </CardBody>
        </Card>
      ) : sortedOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center py-12">
          <p className="text-default-500">No orders found matching your filters</p>
        </div>
      )}
    </div>
  )
}
