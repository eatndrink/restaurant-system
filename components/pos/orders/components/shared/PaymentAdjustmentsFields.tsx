"use client"

import type { OrderType, DeliveryZone } from "@/lib/shared/types/order.types"

import { Input } from "@heroui/input"

import { PaymentDiscountFields } from "./PaymentDiscountFields"

interface PaymentAdjustmentsFieldsProps {
  orderType: OrderType
  deliveryZone?: DeliveryZone
  deliveryChargeAmount?: string
  deliveryChargeError?: string | null
  onDeliveryChargeChange?: (value: string) => void
  showDiscount?: boolean
  discountAmount: string
  discountReason: string
  maxDiscount: number
  discountError?: string | null
  onDiscountAmountChange: (value: string) => void
  onDiscountReasonChange: (value: string) => void
}

export function PaymentAdjustmentsFields({
  orderType,
  deliveryZone = "OUT_OF_CITY",
  deliveryChargeAmount = "",
  deliveryChargeError,
  onDeliveryChargeChange,
  showDiscount = true,
  discountAmount,
  discountReason,
  maxDiscount,
  discountError,
  onDiscountAmountChange,
  onDiscountReasonChange
}: PaymentAdjustmentsFieldsProps) {
  const showDeliveryCharge = orderType === "DELIVERY" && deliveryZone === "OUT_OF_CITY" && onDeliveryChargeChange

  return (
    <div className="space-y-3">
      {showDeliveryCharge && (
        <div className="rounded-2xl border border-default-200 bg-default-50/80 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">Delivery Charge</p>
              <p className="text-xs text-default-400">
                Required before payment for out-of-city delivery orders.
              </p>
            </div>
            <div className="rounded-full bg-warning-100 px-3 py-1 text-xs font-medium text-warning-700">
              Required
            </div>
          </div>

          <div className="mt-2.5 space-y-2">
            <Input
              type="number"
              min={0}
              step="0.01"
              label="Delivery Charge"
              placeholder="0.00"
              startContent={<span className="text-sm text-default-500">Rs</span>}
              value={deliveryChargeAmount}
              onValueChange={onDeliveryChargeChange}
              radius="lg"
              size="sm"
            />

            <p className={`text-xs ${deliveryChargeError ? "text-danger" : "text-default-400"}`}>
              {deliveryChargeError ?? "This charge is added after tax and service charge."}
            </p>
          </div>
        </div>
      )}

      {showDiscount && (
        <div className="rounded-2xl border border-default-200 bg-default-50/80 p-3">
          <PaymentDiscountFields
            discountAmount={discountAmount}
            discountReason={discountReason}
            maxDiscount={maxDiscount}
            errorMessage={discountError}
            onDiscountAmountChange={onDiscountAmountChange}
            onDiscountReasonChange={onDiscountReasonChange}
          />
        </div>
      )}
    </div>
  )
}
