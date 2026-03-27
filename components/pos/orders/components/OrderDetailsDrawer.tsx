"use client"

import { useRef, useState, useEffect } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Spinner } from "@heroui/spinner"
import { Tooltip } from "@heroui/tooltip"
import { XIcon, ArrowRightIcon, PencilSimpleIcon, CopyIcon, CheckIcon, PrinterIcon, CookingPotIcon, CreditCardIcon } from "@phosphor-icons/react/dist/ssr"

import { OrderStatusTabs } from "./OrderStatusTabs"
import { OrderInfoCard } from "./OrderInfoCard"
import { OrderMetadataEditor } from "./OrderMetadataEditor"
import { OrderResponsibleStaffEditor } from "./OrderResponsibleStaffEditor"
import { OrderItemsManager } from "./OrderItemsManager"
import { OrderSummary } from "./OrderSummary"
import { OrderStatusGate } from "./OrderStatusGate"
import { PaymentModal } from "./PaymentModal"
import { MenuSelectionStep } from "./create/steps/MenuSelectionStep"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { usePendingAction } from "@/lib/client/hooks/use-pending-action"
import { useOrderDetailsDrawer } from "@/lib/client/hooks/orders"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { ORDER_STATUS_NEXT_ACTIONS } from "@/lib/shared/constants/order.constants"
import { toast } from "@/lib/client/toast"
import { getDeliveryChargeValidationError } from "@/lib/shared/utils/order-pricing"
import { usePrintFrame } from "@/components/pos/receipts/PrintFrame"
import { BillReceipt } from "@/components/pos/receipts/BillReceipt"
import { KotTicket } from "@/components/pos/receipts/KotTicket"
import { ModificationKotTicket } from "@/components/pos/receipts/ModificationKotTicket"
import { buildBillReceiptData, buildKotData, buildModificationKotData } from "@/lib/client/utils/receipt.builder"

export type DrawerEditMode = "items" | "metadata" | "responsibleStaff" | null

interface OrderDetailsDrawerProps {
  isOpen: boolean
  orderId: string | null
  onOpenChange: (isOpen: boolean) => void
  initialEditMode?: DrawerEditMode
}

export function OrderDetailsDrawer({
  isOpen,
  orderId,
  onOpenChange,
  initialEditMode = null,
}: OrderDetailsDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [isPhoneCopied, setIsPhoneCopied] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const { hasPermission } = usePermissions()
  const { printContent } = usePrintFrame()
  const tenantSettings = useAuthStore(s => s.tenantSettings)
  const currentTenant = useAuthStore(s => s.currentTenant)
  const canUpdateOrders = hasPermission('orders.update')
  const canReadOrders = hasPermission('orders.read')
  const canManageResponsibleStaff = hasPermission('orders.manage')

  const {
    order,
    isLoading,
    error,
    isAddingItems,
    isEditingMetadata,
    isEditingResponsibleStaff,
    metadataDraft,
    responsibleStaffDraft,
    orderCreation,
    workflowStatuses,
    validNextStatuses,
    isLockedForChanges,
    isFinalized,
    canEditResponsibleStaff,
    updateStatusMutation,
    updateItemsMutation,
    updateMetadataMutation,
    updateResponsibleUserMutation,
    handleAddItems,
    handleEditMetadata,
    handleEditResponsibleStaff,
    handleCancelAddItems,
    handleCancelEditMetadata,
    handleCancelEditResponsibleStaff,
    handleConfirmAddItems,
    handleMetadataDraftChange,
    handleConfirmEditMetadata,
    handleResponsibleStaffDraftChange,
    handleConfirmEditResponsibleStaff,
    handleStatusChange,
    handleReset
  } = useOrderDetailsDrawer(orderId)

  const isStatusPending = usePendingAction(order ? `order-status-${order.id}` : undefined)

  const canModifyOrder = canUpdateOrders && !!order && !isLockedForChanges
  const canEditMetadata = canUpdateOrders && !!order && !isFinalized
  const canReassignResponsibleStaff =
    canUpdateOrders &&
    canManageResponsibleStaff &&
    !!order &&
    canEditResponsibleStaff

  // Auto-trigger edit mode when drawer opens with initialEditMode
  useEffect(() => {
    if (!isOpen || !order || !initialEditMode) return

    if (initialEditMode === "items" && canModifyOrder) {
      handleAddItems()
    } else if (initialEditMode === "metadata" && canEditMetadata) {
      handleEditMetadata()
    } else if (initialEditMode === "responsibleStaff" && canReassignResponsibleStaff) {
      handleEditResponsibleStaff()
    }

  }, [isOpen, order?.id, initialEditMode])

  const metadataPhoneError =
    order?.type === "DELIVERY" && isEditingMetadata && !metadataDraft.customerPhone.trim()
      ? "Customer phone is required for delivery orders"
      : null
  const rawMetadataDeliveryCharge = parseFloat(metadataDraft.deliveryCharge)
  const metadataDeliveryChargeError =
    order && isEditingMetadata
      ? getDeliveryChargeValidationError({
        orderType: order.type,
        deliveryCharge: Number.isFinite(rawMetadataDeliveryCharge) ? rawMetadataDeliveryCharge : 0,
        required: false
      })
      : null
  const canSaveMetadata = !metadataPhoneError && !metadataDeliveryChargeError

  const handleSaveChanges = async () => {
    if (!order) return
    const diff = await handleConfirmAddItems()
    if (diff?.hasKotChanges) {
      printContent(<ModificationKotTicket data={buildModificationKotData(order, diff)} />)
    }
  }

  const handleOpenChangeInternal = (open: boolean) => {
    onOpenChange(open)
    if (!open) {
      setIsPhoneCopied(false)
      setPaymentModalOpen(false)
      handleReset()
    }
  }

  const handleCopyPhone = async (phoneNumber: string) => {
    try {
      await navigator.clipboard.writeText(phoneNumber)
      setIsPhoneCopied(true)
      toast.success("Phone number copied")
      setTimeout(() => setIsPhoneCopied(false), 2000)
    } catch {
      toast.error("Copy failed", "Unable to copy the phone number")
    }
  }

  const handlePrintBill = () => {
    if (!order || !tenantSettings || !currentTenant) return
    const receiptData = buildBillReceiptData(order, tenantSettings, currentTenant.name)
    printContent(<BillReceipt data={receiptData} />)
  }

  const handlePrintKot = () => {
    if (!order) return
    const kotData = buildKotData(order, true)
    printContent(<KotTicket data={kotData} />)
  }

  if (!isOpen) return null

  return (
    <>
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
                    <div className="space-y-1">
                      <p className="text-sm text-default-500">
                        {order.customerName || "Walk-in Customer"}
                      </p>
                      {order.customerPhone && (
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-default-700">
                            {order.customerPhone}
                          </p>
                          <Button
                            size="sm"
                            variant="flat"
                            radius="lg"
                            startContent={
                              isPhoneCopied
                                ? <CheckIcon size={14} weight="bold" />
                                : <CopyIcon size={14} weight="bold" />
                            }
                            onPress={() => handleCopyPhone(order.customerPhone!)}
                          >
                            {isPhoneCopied ? "Copied" : "Copy"}
                          </Button>
                        </div>
                      )}
                    </div>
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
                        <p className="font-semibold text-danger">Failed to load order</p>
                        <p className="mt-2 text-sm text-default-500">Please try again</p>
                      </div>
                    </div>
                  )}

                  {order && !isAddingItems && !isEditingMetadata && !isEditingResponsibleStaff && (
                    <div className="max-w-6xl px-6 py-6 mx-auto space-y-6">
                      {/* Status Tabs + Action Button */}
                      <div className="space-y-4">
                        <OrderStatusTabs
                          currentStatus={order.status}
                          workflowStatuses={workflowStatuses}
                        />

                        {/* Status Action Button */}
                        {canUpdateOrders && validNextStatuses.length > 0 && (
                          <div className="flex justify-center">
                            {validNextStatuses.length === 1 ? (
                              <Button
                                color="primary"
                                radius="lg"
                                endContent={<ArrowRightIcon size={20} weight="bold" />}
                                onPress={() => handleStatusChange(validNextStatuses[0])}
                                isLoading={updateStatusMutation.isPending}
                                isDisabled={isStatusPending}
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
                                    isDisabled={isStatusPending}
                                  >
                                    {ORDER_STATUS_NEXT_ACTIONS[order.status]?.[status] ?? status}
                                  </Button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quick Actions Toolbar */}
                      <div className="flex items-center justify-center gap-2">
                        {canReadOrders && (
                          <Tooltip content="Print Bill">
                            <Button
                              isIconOnly
                              variant="flat"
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
                                variant="flat"
                                radius="lg"
                                size="sm"
                                onPress={handlePrintKot}
                              >
                                <CookingPotIcon size={18} />
                              </Button>
                            </Tooltip>
                          </OrderStatusGate>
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

                      {/* Responsive Grid for Info + Summary */}
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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

                  {order && canUpdateOrders && isAddingItems && (
                    <div className="flex flex-col h-full">
                      <div className="flex-1 overflow-hidden">
                        <MenuSelectionStep orderCreation={orderCreation} hideFooter portalContainer={bodyRef.current} />
                      </div>
                    </div>
                  )}

                  {order && canUpdateOrders && isEditingMetadata && (
                    <div className="flex flex-col h-full">
                      <div className="flex-1 overflow-y-auto">
                        <OrderMetadataEditor
                          order={order}
                          metadataDraft={metadataDraft}
                          phoneError={metadataPhoneError}
                          deliveryChargeError={metadataDeliveryChargeError}
                          onFieldChange={handleMetadataDraftChange}
                        />
                      </div>
                    </div>
                  )}

                  {order && canReassignResponsibleStaff && isEditingResponsibleStaff && (
                    <div className="flex flex-col h-full">
                      <div className="flex-1 overflow-y-auto">
                        <OrderResponsibleStaffEditor
                          order={order}
                          responsibleStaffDraft={responsibleStaffDraft}
                          onChange={handleResponsibleStaffDraftChange}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </DrawerBody>

              {order && !isAddingItems && !isEditingMetadata && !isEditingResponsibleStaff && (canModifyOrder || canEditMetadata || canReassignResponsibleStaff) && (
                <DrawerFooter className="px-6 py-4 border-t border-default-200 bg-content1">
                  <div className="flex items-center w-full max-w-6xl gap-2 mx-auto">
                    {canEditMetadata && (
                      <Button
                        variant="bordered"
                        radius="lg"
                        startContent={<PencilSimpleIcon size={20} weight="bold" />}
                        onPress={handleEditMetadata}
                      >
                        Edit Order Info
                      </Button>
                    )}

                    {canModifyOrder && (
                      <Button
                        variant="bordered"
                        radius="lg"
                        startContent={<PencilSimpleIcon size={20} weight="bold" />}
                        onPress={handleAddItems}
                      >
                        Modify Order
                      </Button>
                    )}

                    {canReassignResponsibleStaff && (
                      <Button
                        variant="bordered"
                        radius="lg"
                        startContent={<PencilSimpleIcon size={20} weight="bold" />}
                        onPress={handleEditResponsibleStaff}
                      >
                        Reassign Staff
                      </Button>
                    )}
                  </div>
                </DrawerFooter>
              )}

              {order && canUpdateOrders && isAddingItems && (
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
                        onPress={handleSaveChanges}
                        isDisabled={orderCreation.items.size === 0}
                        isLoading={updateItemsMutation.isPending}
                      >
                        Save Changes
                      </Button>
                    </div>
                  </div>
                </DrawerFooter>
              )}

              {order && isEditingMetadata && (
                <DrawerFooter className="px-6 py-4 border-t border-default-200 bg-content1">
                  <div className="flex items-center justify-end w-full max-w-3xl gap-3 mx-auto">
                    <Button
                      variant="flat"
                      radius="lg"
                      onPress={handleCancelEditMetadata}
                      isDisabled={updateMetadataMutation.isPending}
                    >
                      Cancel
                    </Button>

                    <Button
                      color="primary"
                      radius="lg"
                      startContent={<CheckIcon size={18} weight="bold" />}
                      onPress={handleConfirmEditMetadata}
                      isDisabled={!canSaveMetadata || updateMetadataMutation.isPending}
                      isLoading={updateMetadataMutation.isPending}
                    >
                      Save Order Info
                    </Button>
                  </div>
                </DrawerFooter>
              )}

              {order && canReassignResponsibleStaff && isEditingResponsibleStaff && (
                <DrawerFooter className="px-6 py-4 border-t border-default-200 bg-content1">
                  <div className="flex items-center justify-end w-full max-w-3xl gap-3 mx-auto">
                    <Button
                      variant="flat"
                      radius="lg"
                      onPress={handleCancelEditResponsibleStaff}
                      isDisabled={updateResponsibleUserMutation.isPending}
                    >
                      Cancel
                    </Button>

                    <Button
                      color="primary"
                      radius="lg"
                      startContent={<CheckIcon size={18} weight="bold" />}
                      onPress={handleConfirmEditResponsibleStaff}
                      isDisabled={!responsibleStaffDraft?.id || updateResponsibleUserMutation.isPending}
                      isLoading={updateResponsibleUserMutation.isPending}
                    >
                      Save Responsible Staff
                    </Button>
                  </div>
                </DrawerFooter>
              )}

              {order && (
                <PaymentModal
                  isOpen={paymentModalOpen}
                  onOpenChange={setPaymentModalOpen}
                  order={order}
                  portalContainer={bodyRef.current}
                />
              )}
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  )
}
