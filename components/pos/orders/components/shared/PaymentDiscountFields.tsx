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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Order Discount</p>
        <p className="text-xs text-default-400">Max ${maxDiscount.toFixed(2)}</p>
      </div>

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

      <p className={`text-xs ${errorMessage ? "text-danger" : "text-default-400"}`}>
        {errorMessage ?? "A descriptive reason is required whenever a discount is applied."}
      </p>
    </div>
  )
}
