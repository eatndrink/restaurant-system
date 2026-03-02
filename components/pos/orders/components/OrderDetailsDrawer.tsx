"use client"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Spinner } from "@heroui/spinner"
import { XIcon, ArrowRightIcon, CreditCardIcon, PencilSimpleIcon, PrinterIcon, CookingPotIcon } from "@phosphor-icons/react/dist/ssr"
import { Alert } from "@heroui/alert"

import { OrderStatusTabs } from "./OrderStatusTabs"
import { OrderInfoCard } from "./OrderInfoCard"
import { OrderItemsManager } from "./OrderItemsManager"
import { OrderSummary } from "./OrderSummary"
import { OrderStatusGate } from "./OrderStatusGate"
import { MenuSelectionStep } from "./create/steps/MenuSelectionStep"

import { useOrderDetailsDrawer } from "@/lib/client/hooks/orders"
import { ORDER_STATUS_NEXT_ACTIONS } from "@/lib/shared/constants/order.constants"
import { usePrintFrame } from "@/components/pos/receipts/PrintFrame"
import { BillReceipt } from "@/components/pos/receipts/BillReceipt"
import { KotTicket } from "@/components/pos/receipts/KotTicket"
import { buildBillReceiptData, buildKotData } from "@/lib/client/utils/receipt.builder"
import { useAuthStore } from "@/lib/client/stores/auth.store"

interface OrderDetailsDrawerProps {
  isOpen: boolean
  orderId: string | null
  onOpenChange: (isOpen: boolean) => void
  onOpenPayment?: (orderId: string) => void
}

export function OrderDetailsDrawer({
  isOpen,
  orderId,
  onOpenChange,
  onOpenPayment
}: OrderDetailsDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const { printContent } = usePrintFrame()
  const tenantSettings = useAuthStore(s => s.tenantSettings)
  const currentTenant = useAuthStore(s => s.currentTenant)

  const {
    order,
    isLoading,
    error,
    isAddingItems,
    orderCreation,
    workflowTemplate,
    validNextStatuses,
    updateStatusMutation,
    updateItemsMutation,
    handleAddItems,
    handleCancelAddItems,
    handleConfirmAddItems,
    handleStatusChange,
    handleReset
  } = useOrderDetailsDrawer(orderId)

  const handleOpenChangeInternal = (open: boolean) => {
    onOpenChange(open)
    if (!open) {
      handleReset()
    }
  }

  const handlePayBill = (closeDrawer: () => void) => {
    if (order && onOpenPayment) {
      closeDrawer()
      onOpenPayment(order.id)
    }
  }

  const handlePrintBill = () => {
    if (!order || !tenantSettings || !currentTenant) return
    const receiptData = buildBillReceiptData(order, tenantSettings, currentTenant.name)
    printContent(<BillReceipt data={receiptData} />)
  }

  const handlePrintKot = () => {
    if (!order) return
    const kotData = buildKotData(order)
    printContent(<KotTicket data={kotData} />)
  }

  if (!isOpen) return null

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={handleOpenChangeInternal}
      placement="bottom"
      size="5xl"
      hideCloseButton
      classNames={{
        base: "h-[95vh]",
        body: "p-0"
      }}
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex items-center justify-between px-6 py-4 border-b border-default-200">
              <div>
                <h2 className="text-xl font-bold">
                  {order ? `Order ${order.orderNumber}` : "Order Details"}
                </h2>
                {order && (
                  <p className="text-sm text-default-500">
                    {order.customerName || "Walk-in Customer"}
                  </p>
                )}
              </div>
              <Button
                isIconOnly
                variant="light"
                radius="lg"
                onPress={onClose}
              >
                <XIcon size={24} weight="bold" />
              </Button>
            </DrawerHeader>

            <DrawerBody className="overflow-y-auto">
              <div ref={bodyRef}>
              {isLoading && (
                <div className="flex items-center justify-center h-full">
                  <Spinner size="lg" label="Loading order details..." variant="wave" />
                </div>
              )}

              {error && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <p className="text-danger font-semibold">Failed to load order</p>
                    <p className="text-sm text-default-500 mt-2">Please try again</p>
                  </div>
                </div>
              )}

              {order && !isAddingItems && (
                <div className="px-6 py-6 space-y-6 max-w-6xl mx-auto">
                  {/* Status Tabs + Action Button */}
                  <div className="space-y-4">
                    <OrderStatusTabs
                      currentStatus={order.status}
                      workflowTemplate={workflowTemplate as any}
                    />

                    {/* Status Action Button */}
                    {validNextStatuses.length > 0 && (
                      <div className="flex justify-center">
                        {validNextStatuses.length === 1 ? (
                          <Button
                            color="primary"
                            size="lg"
                            radius="lg"
                            endContent={<ArrowRightIcon size={20} weight="bold" />}
                            onPress={() => handleStatusChange(validNextStatuses[0])}
                            isLoading={updateStatusMutation.isPending}
                          >
                            {ORDER_STATUS_NEXT_ACTIONS[order.status]?.[validNextStatuses[0]] ?? validNextStatuses[0]}
                          </Button>
                        ) : (
                          <div className="flex gap-2">
                            {validNextStatuses.map((status) => (
                              <Button
                                key={status}
                                color="primary"
                                variant="flat"
                                radius="lg"
                                onPress={() => handleStatusChange(status)}
                                isLoading={updateStatusMutation.isPending}
                              >
                                {ORDER_STATUS_NEXT_ACTIONS[order.status]?.[status] ?? status}
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Responsive Grid for Info + Summary */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <OrderInfoCard order={order} />
                    <OrderSummary order={order} />
                  </div>

                  {/* Order Items - Full Width (Read-only) */}
                  <OrderItemsManager
                    order={order}
                    isEditable={false}
                  />
                </div>
              )}

              {order && isAddingItems && (
                <div className="h-full flex flex-col">
                  {/* Warning Banner */}
                  {order.status !== "PENDING" && (
                    <div className="px-6 pt-6">
                      <Alert
                        color="warning"
                        radius="lg"
                        title="Warning"
                        description="This order has been confirmed. Modifying items may cause kitchen confusion."
                      />
                    </div>
                  )}

                  <div className="flex-1 overflow-hidden">
                    <MenuSelectionStep orderCreation={orderCreation} hideFooter portalContainer={bodyRef.current} />
                  </div>
                </div>
              )}
              </div>
            </DrawerBody>

            {order && !isAddingItems && (
              <DrawerFooter className="px-6 py-4 border-t border-default-200 bg-content1">
                <div className="flex items-center justify-between w-full max-w-6xl mx-auto gap-4">
                  {/* Left: Modify + Print actions */}
                  <div className="flex items-center gap-2">
                    <OrderStatusGate status={order.status} hideWhenFinalized>
                      <Button
                        variant="bordered"
                        size="lg"
                        radius="lg"
                        startContent={<PencilSimpleIcon size={20} weight="bold" />}
                        onPress={handleAddItems}
                      >
                        Modify Order
                      </Button>
                    </OrderStatusGate>

                    <Button
                      variant="bordered"
                      size="lg"
                      radius="lg"
                      startContent={<PrinterIcon size={20} />}
                      onPress={handlePrintBill}
                    >
                      Print Bill
                    </Button>

                    <OrderStatusGate
                      status={order.status}
                      allowedStatuses={["CONFIRMED", "PREPARING", "READY", "SERVED", "COMPLETED"]}
                    >
                      <Button
                        variant="bordered"
                        size="lg"
                        radius="lg"
                        startContent={<CookingPotIcon size={20} />}
                        onPress={handlePrintKot}
                      >
                        Print KOT
                      </Button>
                    </OrderStatusGate>
                  </div>

                  {/* Right: Payment */}
                  <OrderStatusGate
                    status={order.status}
                    paymentStatus={order.paymentStatus}
                    onlyWhenUnpaid
                  >
                    <Button
                      color="success"
                      size="lg"
                      radius="lg"
                      startContent={<CreditCardIcon size={20} weight="bold" />}
                      onPress={() => handlePayBill(onClose)}
                      className="font-semibold"
                    >
                      Pay Bills
                    </Button>
                  </OrderStatusGate>
                </div>
              </DrawerFooter>
            )}

            {order && isAddingItems && (
              <DrawerFooter className="px-6 py-4 border-t border-default-200 bg-content1">
                <div className="flex items-center justify-between w-full max-w-6xl mx-auto">
                  <div className="text-sm text-default-600">
                    {orderCreation.items.size} items selected
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="flat"
                      radius="lg"
                      onPress={handleCancelAddItems}
                    >
                      Cancel
                    </Button>
                    <Button
                      color="primary"
                      radius="lg"
                      onPress={handleConfirmAddItems}
                      isDisabled={orderCreation.items.size === 0}
                      isLoading={updateItemsMutation.isPending}
                    >
                      Save Changes
                    </Button>
                  </div>
                </div>
              </DrawerFooter>
            )}
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
