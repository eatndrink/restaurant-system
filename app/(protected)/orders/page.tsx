"use client"

import type { Order, OrderStatusFilter, OrderSortOption } from "@/lib/shared/types"

import { useState, useMemo } from "react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { useDisclosure } from "@heroui/use-disclosure"
import { ReceiptIcon } from "@phosphor-icons/react"

import { OrderFilters } from "@/components/pos/orders/OrderFilters"
import { OrderCard } from "@/components/pos/orders/OrderCard"
import { CreateOrderDrawer } from "@/components/pos/orders/create/CreateOrderDrawer"
import { useOrders } from "@/lib/client/queries/order.query"
import { useOrdersSocket } from "@/lib/client/hooks/useOrdersSocket"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { PageHeader } from "@/components/pos/ui/PageHeader"

export default function OrdersPage() {
  const { currentTenant, tenantSettings } = useAuthStore()
  const [selectedStatus, setSelectedStatus] = useState<OrderStatusFilter>("all")
  const [sortBy, setSortBy] = useState<OrderSortOption>("latest")
  const [searchQuery, setSearchQuery] = useState("")
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  // Subscribe to realtime order updates via Socket.io
  useOrdersSocket(currentTenant?.id)



  // Fetch all orders for today (filtering handled client-side)
  const { data, isLoading, error } = useOrders({})

  // Filter orders client-side
  const filteredOrders = useMemo(() => {
    if (!data?.orders) return []

    return data.orders.filter((order: Order) => {
      // 1. Status Filter
      if (selectedStatus !== "all" && order.status !== selectedStatus) {
        return false
      }

      // 2. Search Filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchOrderNumber = order.orderNumber.toLowerCase().includes(query)
        const matchCustomer = order.customerName?.toLowerCase().includes(query)
        const matchTable = order.tableNumber?.toLowerCase().includes(query)

        return matchOrderNumber || matchCustomer || matchTable
      }

      return true
    })
  }, [data?.orders, selectedStatus, searchQuery])

  // Client-side sorting
  const sortedOrders = useMemo(() => {
    const orders = [...filteredOrders]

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
  }, [filteredOrders, sortBy])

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
    <div className="space-y-4">
      <PageHeader
        icon={<ReceiptIcon size={32} weight="duotone" className="text-foreground" />}
        title="Orders"
        searchPlaceholder="Search Order ID or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        actionLabel="Create New Order"
        onAction={onOpen}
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
        workflowTemplate={tenantSettings?.workflowTemplate}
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
