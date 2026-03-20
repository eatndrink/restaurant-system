"use client"

import type { Order } from "@/lib/shared/types"

import { Card, CardBody } from "@heroui/card"
import { Chip } from "@heroui/chip"
import { UserIcon, TableIcon, ClockIcon, ReceiptIcon, MapPin } from "@phosphor-icons/react"

import { ORDER_TYPE_LABELS } from "@/lib/shared/constants/order.constants"
import { isPrepaidOrder } from "@/lib/shared/types/order.types"
import { formatOrderDate } from "@/lib/shared/utils/format-date"

interface OrderInfoCardProps {
  order: Order
}

export function OrderInfoCard({ order }: OrderInfoCardProps) {
  const orderDate = formatOrderDate(order.createdAt)

  return (
    <Card radius="lg" shadow="sm">
      <CardBody className="p-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-default-100">
              <UserIcon size={20} weight="duotone" className="text-default-600" />
            </div>
            <div>
              <p className="text-xs text-default-500">Created By</p>
              <p className="text-sm font-semibold">{order.createdByName ?? "Staff"}</p>
            </div>
          </div>

          {order.responsibleUserName && (
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <UserIcon size={20} weight="duotone" className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-default-500">Responsible Staff</p>
                <p className="text-sm font-semibold">{order.responsibleUserName}</p>
                {order.responsibleUserStaffCode && (
                  <p className="text-xs text-default-500">{order.responsibleUserStaffCode}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ReceiptIcon size={20} weight="duotone" className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-default-500">Order Type</p>
              <p className="text-sm font-semibold">{ORDER_TYPE_LABELS[order.type]}</p>
            </div>
          </div>

          {order.tableNumber && (
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <TableIcon size={20} weight="duotone" className="text-warning" />
              </div>
              <div>
                <p className="text-xs text-default-500">Table Number</p>
                <p className="text-sm font-semibold">{order.tableNumber}</p>
              </div>
            </div>
          )}

          {order.customerName && (
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <UserIcon size={20} weight="duotone" className="text-success" />
              </div>
              <div>
                <p className="text-xs text-default-500">Customer Name</p>
                <p className="text-sm font-semibold">{order.customerName}</p>
              </div>
            </div>
          )}

          {order.customerAddress && (
            <div className="col-span-2 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-danger/10">
                <MapPin size={20} weight="duotone" className="text-danger" />
              </div>
              <div>
                <p className="text-xs text-default-500">Delivery Address</p>
                <p className="text-sm font-semibold whitespace-pre-line">{order.customerAddress}</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-default-100">
              <ClockIcon size={20} weight="duotone" className="text-default-600" />
            </div>
            <div>
              <p className="text-xs text-default-500">Order Time</p>
              <p className="text-sm font-semibold">{orderDate}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Chip size="sm" variant="flat" color="primary">
            {order.items.length} {order.items.length === 1 ? "Item" : "Items"}
          </Chip>
          {isPrepaidOrder(order) && (
            <Chip size="sm" variant="flat" color="success">
              Prepaid ✓
            </Chip>
          )}
          {order.paymentStatus === "PAID" && !isPrepaidOrder(order) && (
            <Chip size="sm" variant="flat" color="success">
              Paid
            </Chip>
          )}
          {order.paymentStatus === "PENDING" && order.paidAmount != null && order.paidAmount > 0 && (
            <Chip size="sm" variant="flat" color="danger">
              Payment Adjustment Needed
            </Chip>
          )}
          {order.paymentStatus === "PENDING" && (order.paidAmount == null || order.paidAmount === 0) && (
            <Chip size="sm" variant="flat" color="warning">
              Payment Pending
            </Chip>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
