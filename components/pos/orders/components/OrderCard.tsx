"use client"

import type { Order, OrderStatus } from "@/lib/shared/types"

import { useState, useMemo } from "react"
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card"
import { Avatar } from "@heroui/avatar"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { Checkbox } from "@heroui/checkbox"
import { CircularProgress } from "@heroui/progress"
import { Tooltip } from "@heroui/tooltip"
import { EyeIcon, PrinterIcon, CookingPotIcon, CreditCardIcon, ArrowRightIcon, NotePencilIcon, IdentificationCardIcon, UserSwitchIcon } from "@phosphor-icons/react/dist/ssr"

import { OrderDetailsDrawer, type DrawerEditMode } from "./OrderDetailsDrawer"
import { PaymentModal } from "./PaymentModal"
import { OrderStatusGate } from "./OrderStatusGate"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { usePendingAction } from "@/lib/client/hooks/use-pending-action"
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, ORDER_TYPE_LABELS, ORDER_STATUS_NEXT_ACTIONS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS } from "@/lib/shared/constants/order.constants"
import { isPrepaidOrder } from "@/lib/shared/types/order.types"
import { formatOrderDate } from "@/lib/shared/utils/format-date"
import { usePrintFrame } from "@/components/pos/receipts/PrintFrame"
import { BillReceipt } from "@/components/pos/receipts/BillReceipt"
import { KotTicket } from "@/components/pos/receipts/KotTicket"
import { buildBillReceiptData, buildKotData } from "@/lib/client/utils/receipt.builder"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { useOrderActivityStore } from "@/lib/client/stores/order-activity.store"
import { useWorkflowConfig } from "@/lib/client/queries/workflow.query"
import { useUpdateOrderStatus } from "@/lib/client/queries/order.query"
import { buildWorkflowRuntimeConfig, isOrderLockedForChanges, calculateWorkflowProgress } from "@/lib/shared/utils/workflow.utils"
import { DEFAULT_ORDER_LOCK_STATUS, WORKFLOW_TEMPLATES } from "@/lib/shared/constants/workflow-data.constants"

interface OrderCardProps {
  order: Order
}

export function OrderCard({ order }: OrderCardProps) {
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false)
  const [drawerEditMode, setDrawerEditMode] = useState<DrawerEditMode>(null)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const { hasPermission } = usePermissions()
  const { printContent } = usePrintFrame()
  const tenantSettings = useAuthStore(s => s.tenantSettings)
  const currentTenant = useAuthStore(s => s.currentTenant)
  const { data: workflowConfig } = useWorkflowConfig(true)
  const updateStatusMutation = useUpdateOrderStatus()
  const isStatusPending = usePendingAction(`order-status-${order.id}`)
  const unseenChange = useOrderActivityStore((s) => s.getUnseenChange(order.id))
  const markSeen = useOrderActivityStore((s) => s.markSeen)

  const orderDate = formatOrderDate(order.createdAt)
  const customerInitials = order.customerName?.slice(0, 2).toUpperCase() || order.tableNumber || "??"

  const canReadOrders = hasPermission('orders.read')
  const canUpdateOrders = hasPermission('orders.update')
  const canManageResponsibleStaff = hasPermission('orders.manage')

  const runtimeWorkflowConfig = useMemo(
    () => workflowConfig ?? buildWorkflowRuntimeConfig(WORKFLOW_TEMPLATES.STANDARD, DEFAULT_ORDER_LOCK_STATUS),
    [workflowConfig]
  )

  const validNextStatuses = useMemo(
    () => runtimeWorkflowConfig.transitions[order.status] ?? [],
    [order.status, runtimeWorkflowConfig]
  )

  const isFinalized = order.status === 'COMPLETED' || order.status === 'CANCELLED'

  const isLockedForChanges = useMemo(
    () => isOrderLockedForChanges(order.status, runtimeWorkflowConfig.statuses, runtimeWorkflowConfig.lockStatus),
    [order.status, runtimeWorkflowConfig]
  )

  const orderProgress = useMemo(
    () => calculateWorkflowProgress(order.status, runtimeWorkflowConfig.statuses),
    [order.status, runtimeWorkflowConfig]
  )

  const forwardTransitions = useMemo(
    () => validNextStatuses.filter(s => s !== 'CANCELLED'),
    [validNextStatuses]
  )

  const handlePrintBill = () => {
    if (!tenantSettings || !currentTenant) return
    const receiptData = buildBillReceiptData(order, tenantSettings, currentTenant.name)
    printContent(<BillReceipt data={receiptData} />)
  }

  const handlePrintKot = () => {
    const kotData = buildKotData(order, true)
    printContent(<KotTicket data={kotData} />)
  }

  const handleAdvanceStatus = async (nextStatus: OrderStatus) => {
    await updateStatusMutation.mutateAsync({
      id: order.id,
      data: { status: nextStatus }
    })
  }

  const handleOpenDrawerWithEdit = (mode: DrawerEditMode) => {
    setDrawerEditMode(mode)
    setDetailsDrawerOpen(true)
  }

  const handleDrawerOpenChange = (open: boolean) => {
    setDetailsDrawerOpen(open)
    if (!open) setDrawerEditMode(null)
  }

  const handleViewOrder = () => {
    markSeen(order.id)
    setDetailsDrawerOpen(true)
  }

  return (
    <>
      <Card radius="lg" shadow="sm" className="w-full relative">
        {unseenChange && (
          <Tooltip content={`${unseenChange.actorName} — ${unseenChange.action.replace('_', ' ')}`}>
            <div className="absolute top-2 right-2 z-10">
              <span className="flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
              </span>
            </div>
          </Tooltip>
        )}
        <CardHeader className="flex flex-col items-start gap-2 px-4 pt-4 pb-3">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Order# {order.orderNumber}</span>
              <span className="text-default-400 text-sm">/ {ORDER_TYPE_LABELS[order.type]}</span>
            </div>
            <span className="text-default-400 text-xs">{orderDate}</span>
          </div>
        </CardHeader>

        <CardBody className="px-4 py-3 gap-3">
          <div className="flex items-center gap-3">
            <Avatar
              name={order.tableNumber || customerInitials}
              classNames={{
                base: "bg-primary text-white font-bold",
                name: "text-sm"
              }}
              radius="lg"
              size="md"
            />
            <div>
              <p className="text-xs text-default-500">Customer Name</p>
              <p className="text-sm font-medium">{order.customerName || "Walk-in Customer"}</p>
              {order.customerPhone && (
                <p className="text-xs text-default-500 mt-1">
                  Phone: <span className="text-sm font-medium text-foreground">{order.customerPhone}</span>
                </p>
              )}
              <div className="mt-1.5 space-y-0.5">
                {order.createdByName && (
                  <p className="text-xs text-default-500">
                    Created by: <span className="font-medium text-foreground">{order.createdByName}</span>
                  </p>
                )}
                {order.responsibleUserName && (
                  <p className="text-xs text-default-500">
                    Responsible: <span className="font-medium text-foreground">{order.responsibleUserName}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-2 px-3 bg-warning-50 dark:bg-warning-50/30 rounded-lg">
            <div className="flex items-center gap-3">
              <CircularProgress
                value={orderProgress}
                color={ORDER_STATUS_COLORS[order.status]}
                size="sm"
                showValueLabel={true}
                aria-label="Order progress"
                classNames={{
                  svg: "w-12 h-12",
                  value: "text-xs font-semibold"
                }}
              />
              <Chip
                color={ORDER_STATUS_COLORS[order.status]}
                variant="flat"
                size="sm"
                radius="sm"
              >
                {ORDER_STATUS_LABELS[order.status]}
              </Chip>
              {isPrepaidOrder(order) && (
                <Chip
                  color="success"
                  variant="flat"
                  size="sm"
                  radius="sm"
                >
                  Prepaid ✓
                </Chip>
              )}
              {!isPrepaidOrder(order) && order.paymentStatus !== "PAID" && (
                <Chip
                  color={PAYMENT_STATUS_COLORS[order.paymentStatus]}
                  variant="flat"
                  size="sm"
                  radius="sm"
                >
                  {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                </Chip>
              )}
            </div>
            <div className="flex items-center gap-1 text-warning-600 dark:text-warning-500">
              <span className="text-sm font-medium">{order.items.length} Items</span>
            </div>
          </div>

          <div className="border border-default-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-3 py-2 bg-default-100 text-xs font-medium text-default-600">
              <span>Items</span>
              <span className="text-center w-12">Qty</span>
              <span className="text-right w-20">Price</span>
            </div>
            <div className="max-h-32 overflow-y-auto">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-3 py-2 border-b border-default-100 last:border-0 items-center"
                >
                  <Checkbox size="sm" radius="sm" />
                  <span className="text-sm truncate">{item.productName}{item.variantName !== 'Default' ? ` (${item.variantName})` : ''}</span>
                  <span className="text-sm text-default-600 text-center w-12">{item.quantity}</span>
                  <span className="text-sm font-medium text-right w-20">$ {item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="px-3 py-3 border-t-2 border-default-200 bg-default-50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Total</span>
                <span className="text-lg font-bold">$ {order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </CardBody>

        <CardFooter className="px-4 pb-4 pt-0">
          <div className="flex items-center justify-between w-full">
            {/* Left: informational actions */}
            <div className="flex items-center gap-1">
              <Tooltip content="See Details">
                <Button
                  isIconOnly
                  variant="light"
                  radius="lg"
                  size="sm"
                  onPress={handleViewOrder}
                >
                  <EyeIcon size={18} />
                </Button>
              </Tooltip>

              {canReadOrders && (
                <Tooltip content="Print Bill">
                  <Button
                    isIconOnly
                    variant="light"
                    radius="lg"
                    size="sm"
                    onPress={handlePrintBill}
                  >
                    <PrinterIcon size={18} />
                  </Button>
                </Tooltip>
              )}

              {canUpdateOrders && (
                <OrderStatusGate
                  status={order.status}
                  allowedStatuses={["CONFIRMED", "PREPARING", "READY", "SERVED", "COMPLETED"]}
                >
                  <Tooltip content="Print KOT">
                    <Button
                      isIconOnly
                      variant="light"
                      radius="lg"
                      size="sm"
                      onPress={handlePrintKot}
                    >
                      <CookingPotIcon size={18} />
                    </Button>
                  </Tooltip>
                </OrderStatusGate>
              )}

              {canUpdateOrders && !isLockedForChanges && (
                <Tooltip content="Modify Order">
                  <Button
                    isIconOnly
                    variant="light"
                    radius="lg"
                    size="sm"
                    onPress={() => handleOpenDrawerWithEdit("items")}
                  >
                    <NotePencilIcon size={18} />
                  </Button>
                </Tooltip>
              )}

              {canUpdateOrders && !isFinalized && (
                <Tooltip content="Edit Order Info">
                  <Button
                    isIconOnly
                    variant="light"
                    radius="lg"
                    size="sm"
                    onPress={() => handleOpenDrawerWithEdit("metadata")}
                  >
                    <IdentificationCardIcon size={18} />
                  </Button>
                </Tooltip>
              )}

              {canManageResponsibleStaff && !isFinalized && (
                <Tooltip content="Reassign Staff">
                  <Button
                    isIconOnly
                    variant="light"
                    radius="lg"
                    size="sm"
                    onPress={() => handleOpenDrawerWithEdit("responsibleStaff")}
                  >
                    <UserSwitchIcon size={18} />
                  </Button>
                </Tooltip>
              )}
            </div>

            {/* Right: primary actions */}
            <div className="flex items-center gap-1">
              {canUpdateOrders && forwardTransitions.length === 1 && (
                <Tooltip content={ORDER_STATUS_NEXT_ACTIONS[order.status]?.[forwardTransitions[0]] ?? forwardTransitions[0]}>
                  <Button
                    isIconOnly
                    variant="flat"
                    color="primary"
                    radius="lg"
                    size="sm"
                    onPress={() => handleAdvanceStatus(forwardTransitions[0] as OrderStatus)}
                    isLoading={updateStatusMutation.isPending}
                    isDisabled={isStatusPending}
                  >
                    <ArrowRightIcon size={18} weight="bold" />
                  </Button>
                </Tooltip>
              )}

              {canUpdateOrders && forwardTransitions.length > 1 && (
                forwardTransitions.map((status) => (
                  <Tooltip key={status} content={ORDER_STATUS_NEXT_ACTIONS[order.status]?.[status] ?? status}>
                    <Button
                      isIconOnly
                      variant="flat"
                      color="primary"
                      radius="lg"
                      size="sm"
                      onPress={() => handleAdvanceStatus(status as OrderStatus)}
                      isLoading={updateStatusMutation.isPending}
                      isDisabled={isStatusPending}
                    >
                      <ArrowRightIcon size={18} weight="bold" />
                    </Button>
                  </Tooltip>
                ))
              )}

              {canUpdateOrders && (
                <OrderStatusGate
                  status={order.status}
                  paymentStatus={order.paymentStatus}
                  onlyWhenUnpaid
                >
                  <Tooltip content="Pay Bills">
                    <Button
                      isIconOnly
                      variant="flat"
                      color="success"
                      radius="lg"
                      size="sm"
                      onPress={() => setPaymentModalOpen(true)}
                    >
                      <CreditCardIcon size={18} weight="bold" />
                    </Button>
                  </Tooltip>
                </OrderStatusGate>
              )}
            </div>
          </div>
        </CardFooter>
      </Card>

      <OrderDetailsDrawer
        isOpen={detailsDrawerOpen}
        orderId={order.id}
        onOpenChange={handleDrawerOpenChange}
        initialEditMode={drawerEditMode}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        order={order}
      />
    </>
  )
}
