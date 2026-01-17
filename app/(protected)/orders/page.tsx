"use client"

import { useState } from "react"

import { OrdersPageHeader } from "@/components/orders/OrdersPageHeader"
import { OrderFilters, OrderStatusFilter, OrderSortOption } from "@/components/orders/OrderFilters"
import { OrderCard } from "@/components/orders/OrderCard"
import { MOCK_ORDERS } from "@/lib/shared/data/mock-orders"
import { useOrderFilters } from "@/hooks/useOrderFilters"

export default function OrdersPage() {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatusFilter>("all")
  const [sortBy, setSortBy] = useState<OrderSortOption>("latest")
  const [searchQuery, setSearchQuery] = useState("")

  const { filteredOrders, statusCounts } = useOrderFilters({
    orders: MOCK_ORDERS,
    statusFilter: selectedStatus,
    searchQuery,
    sortBy
  })

  return (
    <div className="space-y-6">
      <OrdersPageHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <OrderFilters
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        sortBy={sortBy}
        onSortChange={setSortBy}
        statusCounts={statusCounts}
      />

      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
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
