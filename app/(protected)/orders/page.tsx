"use client"

import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Kbd } from "@heroui/kbd"
import { useDisclosure } from "@heroui/use-disclosure"
import { ReceiptIcon } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { useOrders } from "@/lib/client/queries/order.query"
import { useCurrentSession } from "@/lib/client/queries/session.query"
import { useOrdersSocket } from "@/lib/client/hooks/useOrdersSocket"
import { useOrdersPage } from "@/lib/client/hooks/orders"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { OrderFilters, OrderCard, CreateOrderDrawer } from "@/components/pos/orders"

export default function OrdersPage() {
  const { currentTenant, tenantSettings } = useAuthStore()
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const { data: currentSession, isLoading: isLoadingSession } = useCurrentSession()

  useOrdersSocket(currentTenant?.id)

  useHotkeys('o', () => {
    if (currentSession) onOpen()
  }, { enabled: !isOpen, enableOnFormTags: false })

  const { data, isLoading, error } = useOrders(
    currentSession
      ? {
          sessionId: currentSession.id,
          scope: 'SESSION',
          limit: 10000,
        }
      : undefined,
    Boolean(currentSession)
  )

  const {
    selectedStatus,
    sortBy,
    searchQuery,
    sortedOrders,
    statusCounts,
    setSelectedStatus,
    setSortBy,
    setSearchQuery,
  } = useOrdersPage({ orders: data?.orders })

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<ReceiptIcon size={32} weight="duotone" className="text-foreground" />}
        title="Orders"
        searchPlaceholder="Search Order ID or Customer Name"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        actionLabel={currentSession ? "Create New Order" : undefined}
        onAction={currentSession ? onOpen : undefined}
        actionEndContent={currentSession ? <Kbd className="ml-1" >O</Kbd> : undefined}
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

      {isLoadingSession ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" label="Loading session..." variant="wave" />
        </div>
      ) : !currentSession ? (
        <Card radius="lg" shadow="sm">
          <CardBody className="p-6">
            <p className="text-default-600 text-center">
              No open session found. Open a session to operate on live orders.
            </p>
          </CardBody>
        </Card>
      ) : isLoading ? (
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
