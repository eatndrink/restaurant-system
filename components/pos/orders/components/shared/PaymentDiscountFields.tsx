"use client"

import { Input, Textarea } from "@heroui/input"

interface PaymentDiscountFieldsProps {
  discountAmount: string
  discountReason: string
  maxDiscount: number
  errorMessage?: string | null
  onDiscountAmountChange: (value: string) => void
  onDiscountReasonChange: (value: string) => void
}

export function PaymentDiscountFields({
  discountAmount,
  discountReason,
  maxDiscount,
  errorMessage,
  onDiscountAmountChange,
  onDiscountReasonChange
}: PaymentDiscountFieldsProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">Order Discount</p>
          <p className="text-xs text-default-400">
            Apply a flat amount and document why the order is being adjusted.
          </p>
        </div>
        <div className="rounded-full bg-default-100 px-3 py-1 text-xs font-medium text-default-500">
          Max Rs {maxDiscount.toFixed(2)}
        </div>
      </div>

      <div className="grid gap-2.5 lg:grid-cols-[0.9fr_1.1fr]">
        <Input
          type="number"
          min={0}
          step="0.01"
          label="Discount Amount"
          placeholder="0.00"
          startContent={<span className="text-sm text-default-500">Rs</span>}
          value={discountAmount}
          onValueChange={onDiscountAmountChange}
          radius="lg"
          size="sm"
        />

        <Textarea
          label="Discount Reason"
          placeholder="Describe why this discount is being applied"
          value={discountReason}
          onValueChange={onDiscountReasonChange}
          minRows={1}
          radius="lg"
          size="sm"
        />
      </div>

      <p className={`text-xs ${errorMessage ? "text-danger" : "text-default-400"}`}>
        {errorMessage ?? "A descriptive reason is required whenever a discount is applied."}
      </p>
    </div>
  )
}
