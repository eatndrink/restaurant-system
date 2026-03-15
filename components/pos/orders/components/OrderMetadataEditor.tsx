"use client"

import type { Order } from "@/lib/shared/types"

import { Input, Textarea } from "@heroui/input"
import { Chip } from "@heroui/chip"

interface OrderMetadataEditorProps {
  order: Order
  metadataDraft: {
    customerName: string
    customerPhone: string
    customerAddress: string
    deliveryCharge: string
  }
  phoneError?: string | null
  deliveryChargeError?: string | null
  onFieldChange: (
    field: "customerName" | "customerPhone" | "customerAddress" | "deliveryCharge",
    value: string
  ) => void
}

export function OrderMetadataEditor({
  order,
  metadataDraft,
  phoneError,
  deliveryChargeError,
  onFieldChange
}: OrderMetadataEditorProps) {
  const addressLabel = order.type === "DELIVERY" ? "Delivery Address" : "Address"

  return (
    <div className="max-w-3xl px-6 py-6 mx-auto space-y-6">
      <div className="p-6 border shadow-sm rounded-3xl border-default-200 bg-gradient-to-br from-warning-50 via-content1 to-primary-50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-default-500">
              Edit Order Info
            </p>
            <h3 className="mt-2 text-2xl font-bold text-foreground">
              Update customer and delivery details
            </h3>
            <p className="max-w-2xl mt-2 text-sm text-default-600">
              This mode only edits order metadata. Items, discount, payment, and status remain untouched.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Chip size="sm" variant="flat" color="primary">
              {order.type.replace("_", " ")}
            </Chip>
            <Chip size="sm" variant="flat">
              {order.orderNumber}
            </Chip>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Customer Name"
          placeholder="Enter customer name"
          value={metadataDraft.customerName}
          onValueChange={(value) => onFieldChange("customerName", value)}
          radius="lg"
        />

        <Input
          label={order.type === "DELIVERY" ? "Customer Number *" : "Customer Number"}
          placeholder="Enter customer phone number"
          value={metadataDraft.customerPhone}
          onValueChange={(value) => onFieldChange("customerPhone", value)}
          radius="lg"
          isInvalid={!!phoneError}
          errorMessage={phoneError}
        />

        {order.type === "DELIVERY" && (
          <Input
            type="number"
            min={0}
            step="0.01"
            label="Delivery Charge"
            placeholder="0.00"
            value={metadataDraft.deliveryCharge}
            onValueChange={(value) => onFieldChange("deliveryCharge", value)}
            radius="lg"
            startContent={<span className="text-default-400">Rs</span>}
            isInvalid={!!deliveryChargeError}
            errorMessage={deliveryChargeError ?? "Optional while the order is unpaid, but required before payment."}
          />
        )}

        <Textarea
          label={addressLabel}
          placeholder={order.type === "DELIVERY" ? "Enter delivery address" : "Enter address or location notes"}
          value={metadataDraft.customerAddress}
          onValueChange={(value) => onFieldChange("customerAddress", value)}
          radius="lg"
          minRows={4}
          className="md:col-span-2"
        />
      </div>
    </div>
  )
}
