"use client"

import type { Order } from "@/lib/shared/types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PrinterIcon } from "@phosphor-icons/react"

import {
  ORDER_TYPE_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS
} from "@/lib/shared/constants/order.constants"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { usePrintFrame } from "@/components/pos/receipts/PrintFrame"
import { BillReceipt } from "@/components/pos/receipts/BillReceipt"
import { buildBillReceiptData } from "@/lib/client/utils/receipt.builder"
import { useAuthStore } from "@/lib/client/stores/auth.store"

interface OrderBillDrawerProps {
  isOpen: boolean
  order: Order | null
  onOpenChange: () => void
}

export function OrderBillDrawer({ isOpen, order, onOpenChange }: OrderBillDrawerProps) {
  const { hasPermission } = usePermissions()
  const { printContent } = usePrintFrame()
  const tenantSettings = useAuthStore(s => s.tenantSettings)
  const currentTenant = useAuthStore(s => s.currentTenant)

  if (!order || !hasPermission('orders.read')) return null

  const handlePrint = () => {
    if (!tenantSettings || !currentTenant) return

    const receiptData = buildBillReceiptData(order, tenantSettings, currentTenant.name)
    printContent(<BillReceipt data={receiptData} />)
  }

  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange} size="lg" placement="right">
      <DrawerContent>
        {() => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{order.orderNumber}</h2>
                <Chip
                  color={ORDER_STATUS_COLORS[order.status]}
                  variant="flat"
                  radius="lg"
                  size="sm"
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </Chip>
              </div>
            </DrawerHeader>

            <DrawerBody className="gap-4 py-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase text-default-500">Order Details</h3>

                <div className="flex justify-between text-sm">
                  <span className="text-default-500">Order Type</span>
                  <span className="font-semibold">{ORDER_TYPE_LABELS[order.type]}</span>
                </div>

                {order.tableNumber && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-500">Table</span>
                    <span className="font-semibold">{order.tableNumber}</span>
                  </div>
                )}

                {order.customerName && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-500">Customer</span>
                    <span className="font-semibold">{order.customerName}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-default-500">Date & Time</span>
                  <span className="font-semibold">
                    {new Date(order.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>
                </div>
              </div>

              <Divider />

              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase text-default-500">Items</h3>

                {order.items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <span className="font-medium">{item.quantity}x {item.productName}{item.variantName !== 'Default' ? ` (${item.variantName})` : ''}</span>
                      {item.notes && (
                        <p className="mt-1 text-xs text-default-400">{item.notes}</p>
                      )}
                    </div>
                    <span className="ml-4 font-semibold">
                      {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <Divider />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-default-500">Subtotal</span>
                  <span>{order.subtotal.toFixed(2)}</span>
                </div>

                {order.taxAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-500">Tax</span>
                    <span>{order.taxAmount.toFixed(2)}</span>
                  </div>
                )}

                {order.serviceCharge > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-500">Service Charge</span>
                    <span>{order.serviceCharge.toFixed(2)}</span>
                  </div>
                )}

                {order.deliveryCharge > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-500">Delivery Charge</span>
                    <span>{order.deliveryCharge.toFixed(2)}</span>
                  </div>
                )}

                {order.discount > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-warning">
                      <span>Discount</span>
                      <span>-{order.discount.toFixed(2)}</span>
                    </div>
                    {order.discountReason && (
                      <div className="p-3 rounded-lg bg-default-100">
                        <p className="text-xs font-semibold tracking-wide uppercase text-default-500">
                          Discount Reason
                        </p>
                        <p className="mt-1 text-sm text-default-700">{order.discountReason}</p>
                      </div>
                    )}
                  </>
                )}

                <Divider className="my-2" />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{order.total.toFixed(2)}</span>
                </div>
              </div>

              {order.paymentMethod && (
                <>
                  <Divider />
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold uppercase text-default-500">Payment</h3>
                    <div className="flex justify-between text-sm">
                      <span className="text-default-500">Method</span>
                      <span className="font-semibold">{order.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-default-500">Status</span>
                      <Chip size="sm" variant="flat" color={order.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                        {order.paymentStatus}
                      </Chip>
                    </div>
                  </div>
                </>
              )}
            </DrawerBody>

            <DrawerFooter className="border-t border-default-200">
              <Button
                color="primary"
                onPress={handlePrint}
                startContent={<PrinterIcon size={18} />}
                radius="lg"
                className="w-full font-semibold"
              >
                Print Invoice
              </Button>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
