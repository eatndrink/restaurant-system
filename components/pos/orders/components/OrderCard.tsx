"use client"

import type { Order } from "@/lib/shared/types"

import { useState } from "react"
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card"
import { Avatar } from "@heroui/avatar"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { Checkbox } from "@heroui/checkbox"
import { CircularProgress } from "@heroui/progress"

import { OrderDetailsDrawer } from "./OrderDetailsDrawer"
import { PaymentModal } from "./PaymentModal"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, ORDER_TYPE_LABELS } from "@/lib/shared/constants/order.constants"
import { isPrepaidOrder } from "@/lib/shared/types/order.types"
import { formatOrderDate } from "@/lib/shared/utils/format-date"

interface OrderCardProps {
  order: Order
}

export function OrderCard({ order }: OrderCardProps) {
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const { hasPermission } = usePermissions()

  const orderDate = formatOrderDate(order.createdAt)
  const customerInitials = order.customerName?.slice(0, 2).toUpperCase() || order.tableNumber || "??"

  const showPayButton = hasPermission('orders.update') && order.paymentStatus !== "PAID"

  return (
    <>
      <Card radius="lg" shadow="sm" className="w-full">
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
                value={order.progress}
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

        <CardFooter className="px-4 pb-4 pt-0 gap-2">
          <Button
            variant="bordered"
            radius="lg"
            className="flex-1"
            onPress={() => setDetailsDrawerOpen(true)}
          >
            See Details
          </Button>
          {showPayButton && (
            <Button
              color="primary"
              radius="lg"
              className="flex-1"
              onPress={() => setPaymentModalOpen(true)}
            >
              Pay Bills
            </Button>
          )}
        </CardFooter>
      </Card>

      <OrderDetailsDrawer
        isOpen={detailsDrawerOpen}
        orderId={order.id}
        onOpenChange={setDetailsDrawerOpen}
        onOpenPayment={(_orderId) => {
          setDetailsDrawerOpen(false)
          setPaymentModalOpen(true)
        }}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        order={order}
      />
    </>
  )
}
