"use client"

import type { Order } from "@/lib/shared/types"

import { Card, CardBody } from "@heroui/card"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"

interface OrderSummaryProps {
  order: Order
}

export function OrderSummary({ order }: OrderSummaryProps) {
  return (
    <Card radius="lg" shadow="sm">
      <CardBody className="p-4">
        <h3 className="mb-3 text-sm font-bold">Order Summary</h3>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-default-600">Subtotal</span>
            <span className="font-semibold">{order.subtotal.toFixed(2)}</span>
          </div>

          {order.taxAmount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-default-600">Tax</span>
              <span className="font-semibold">{order.taxAmount.toFixed(2)}</span>
            </div>
          )}

          {order.serviceCharge > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-default-600">Service Charge</span>
              <span className="font-semibold">{order.serviceCharge.toFixed(2)}</span>
            </div>
          )}

          {order.deliveryCharge > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-default-600">Delivery Charge</span>
              <span className="font-semibold">{order.deliveryCharge.toFixed(2)}</span>
            </div>
          )}

          {order.discount > 0 && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-danger-600">Discount</span>
                <span className="font-semibold text-danger">-{order.discount.toFixed(2)}</span>
              </div>

              {order.discountReason && (
                <div className="px-3 py-2 rounded-lg bg-default-100">
                  <p className="text-xs font-semibold tracking-wide uppercase text-default-500">
                    Discount Reason
                  </p>
                  <p className="text-sm text-default-700">{order.discountReason}</p>
                </div>
              )}
            </>
          )}

          <Divider className="my-2" />

          <div className="flex justify-between text-base">
            <span className="font-bold">Total Amount</span>
            <span className="text-lg font-bold text-primary">
              {order.total.toFixed(2)}
            </span>
          </div>

          {order.paymentStatus === "PAID" && order.paymentMethod && (
            <>
              <Divider className="my-2" />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-default-600">Payment Status</span>
                  <Chip size="sm" color="success" variant="flat">
                    Paid
                  </Chip>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-default-600">Payment Method</span>
                  <span className="font-semibold capitalize">
                    {order.paymentMethod.replace('_', ' ').toLowerCase()}
                  </span>
                </div>

                {order.paidAmount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-600">Amount Paid</span>
                    <span className="font-semibold">{order.paidAmount.toFixed(2)}</span>
                  </div>
                )}

                {order.paidAmount && order.paidAmount > order.total && (
                  <div className="flex justify-between text-sm">
                    <span className="text-default-600">Change</span>
                    <span className="font-semibold text-success">
                      {(order.paidAmount - order.total).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {order.paymentStatus === "PENDING" && (
            <>
              <Divider className="my-2" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-default-600">Payment Status</span>
                <Chip size="sm" color="warning" variant="flat">
                  Payment Pending
                </Chip>
              </div>
            </>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
