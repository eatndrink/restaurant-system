"use client"

import type { OrderStatus } from "@/lib/shared/types"
import type { DrawerEditMode } from "@/components/pos/orders/components/OrderDetailsDrawer"

import { useCallback, useMemo, useState } from "react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Kbd } from "@heroui/kbd"
import { useDisclosure } from "@heroui/use-disclosure"
import { ReceiptIcon, ChecksIcon } from "@phosphor-icons/react"
import { Chip } from "@heroui/chip"
import { Tooltip } from "@heroui/tooltip"
import { Button } from "@heroui/button"
import { useHotkeys } from "react-hotkeys-hook"

import { useOrders } from "@/lib/client/queries/order.query"
import { useCurrentSession } from "@/lib/client/queries/session.query"
import { useWorkflowConfig } from "@/lib/client/queries/workflow.query"
import { useOrdersSocket } from "@/lib/client/hooks/socket"
import { useOrderActivityStore } from "@/lib/client/stores/order-activity.store"
import { useOrdersPage } from "@/lib/client/hooks/orders"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { OrderFilters, OrderCard, OrderDetailsDrawer, CreateOrderDrawer } from "@/components/pos/orders"

export default function OrdersPage() {
  return (
    <PermissionGate
      permission="orders.read"
      fallback={
        <PermissionDeniedState
          title="Orders unavailable"
          description="You need order read access to view the live order board."
        />
      }
    >
      <OrdersPageContent />
    </PermissionGate>
  )
}

function OrdersPageContent() {
  const { hasPermission } = usePermissions()
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const { data: currentSession, isLoading: isLoadingSession } = useCurrentSession()
  const { data: workflowConfig } = useWorkflowConfig()
  const canCreateOrder = hasPermission('orders.create')

  const workflowStatuses = useMemo<OrderStatus[] | undefined>(() => {
    if (!workflowConfig?.statuses) {
      return undefined
    }

    const nextStatuses: OrderStatus[] = []

    for (const status of [...workflowConfig.statuses, "CANCELLED" as const]) {
      if (!nextStatuses.includes(status)) {
        nextStatuses.push(status)
      }
    }

    return nextStatuses
  }, [workflowConfig?.statuses])

  useOrdersSocket()

  const totalUnseen = useOrderActivityStore((s) => Object.values(s.unseenCounts).reduce((sum, c) => sum + c, 0))
  const markAllSeen = useOrderActivityStore((s) => s.markAllSeen)

  const [drawerOrderId, setDrawerOrderId] = useState<string | null>(null)
  const [drawerEditMode, setDrawerEditMode] = useState<DrawerEditMode>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleOpenDrawer = useCallback((orderId: string, editMode?: DrawerEditMode) => {
    setDrawerOrderId(orderId)
    setDrawerEditMode(editMode ?? null)
    setDrawerOpen(true)
  }, [])

  const handleDrawerOpenChange = useCallback((open: boolean) => {
    setDrawerOpen(open)
    if (!open) {
      setDrawerEditMode(null)
    }
  }, [])

  useHotkeys('o', () => {
    if (currentSession) onOpen()
  }, { enabled: canCreateOrder && !isOpen, enableOnFormTags: false })

  const { data, isLoading, isFetching, error, refetch } = useOrders(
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
  } = useOrdersPage({
    orders: data?.orders,
    availableStatuses: workflowStatuses ? ["all", ...workflowStatuses] : undefined,
  })

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<ReceiptIcon size={32} weight="duotone" className="text-foreground" />}
        title="Orders"
        searchPlaceholder="Search by order, customer, phone, staff..."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={() => refetch()}
        isRefreshing={isFetching && !isLoading}
        endContent={totalUnseen > 0 ? (
          <Tooltip content="Mark all notifications as read" delay={500}>
            <Button
              size="sm"
              variant="flat"
              radius="lg"
              startContent={<ChecksIcon size={16} />}
              onPress={markAllSeen}
            >
              <Chip size="sm" variant="solid" color="primary" className="h-5 min-w-5">{totalUnseen}</Chip>
              <span className="text-xs">Mark all read</span>
            </Button>
          </Tooltip>
        ) : undefined}
        actionLabel={currentSession && canCreateOrder ? "Create New Order" : undefined}
        onAction={currentSession && canCreateOrder ? onOpen : undefined}
        actionEndContent={currentSession && canCreateOrder ? <Kbd className="ml-1" >O</Kbd> : undefined}
      />

      {canCreateOrder && (
        <CreateOrderDrawer
          isOpen={isOpen}
          onOpenChange={onOpenChange}
        />
      )}

      <OrderFilters
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedPaymentStatus={selectedPaymentStatus}
        onPaymentStatusChange={setSelectedPaymentStatus}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedStaff={selectedStaff}
        onStaffChange={setSelectedStaff}
        staffOptions={staffOptions}
        sortBy={sortBy}
        onSortChange={setSortBy}
        statusCounts={statusCounts}
        paymentStatusCounts={paymentStatusCounts}
        workflowStatuses={workflowStatuses}
      />

      <OrderDetailsDrawer
        isOpen={drawerOpen}
        orderId={drawerOrderId}
        onOpenChange={handleDrawerOpenChange}
        initialEditMode={drawerEditMode}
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
            <OrderCard key={order.id} order={order} onOpenDrawer={handleOpenDrawer} />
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
