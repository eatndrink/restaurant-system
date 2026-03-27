"use client"

import type { CartItem } from "@/lib/client/hooks/orders"

import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Divider } from "@heroui/divider"
import { Trash, Minus, Plus } from "@phosphor-icons/react"
import Image from "next/image"


interface OrderItemsListProps {
  items: CartItem[]
  onUpdateQuantity: (variantId: string, quantity: number) => void
  onRemove: (variantId: string) => void
  subtotal: number
  taxAmount: number
  serviceCharge: number
  deliveryCharge?: number
  total: number
  className?: string
}

export function OrderItemsList({
  items,
  onUpdateQuantity,
  onRemove,
  subtotal,
  taxAmount,
  serviceCharge,
  deliveryCharge = 0,
  total,
  className,
}: OrderItemsListProps) {
  if (items.length === 0) {
    return (
      <div className={className}>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-2 text-5xl">🛒</div>
          <p className="text-sm text-default-500">No items added yet</p>
          <p className="mt-1 text-xs text-default-400">
            Select items from the menu
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Items List */}
      <div className="space-y-1.5 lg:space-y-2 mb-2 lg:mb-3">
        {items.map((item) => {
          const price = item.selectedVariant.price
          const itemTotal = price * item.quantity
          const variantId = item.selectedVariant.id
          const displayName = item.selectedVariant.variantName !== 'Default'
            ? `${item.product.name} (${item.selectedVariant.variantName})`
            : item.product.name

          return (
            <div
              key={variantId}
              data-variant-id={variantId}
              className="flex gap-1.5 lg:gap-2 p-1.5 lg:p-2 rounded-lg bg-default-50 hover:bg-default-100 transition-colors"
            >
              {/* Product Image */}
              <div className="flex-shrink-0 w-10 h-10 overflow-hidden rounded-lg lg:w-12 lg:h-12 bg-default-200">
                {item.product.image ? (
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    width={48}
                    height={48}
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-default-400">
                    <span className="text-lg lg:text-xl">🍽️</span>
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <h5 className="text-xs font-semibold leading-tight line-clamp-1">
                  {displayName}
                </h5>
                <p className="text-xs leading-tight text-default-500">
                  {price.toFixed(2)} each
                </p>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1 mt-1">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    radius="lg"
                    onPress={() => onUpdateQuantity(variantId, item.quantity - 1)}
                    className="w-5 h-5 min-w-5 lg:min-w-6 lg:w-6 lg:h-6"
                  >
                    <Minus size={10} weight="bold" className="lg:w-3 lg:h-3" />
                  </Button>

                  <Input
                    type="number"
                    value={item.quantity.toString()}
                    onValueChange={(value) => {
                      const num = parseInt(value) || 1
                      onUpdateQuantity(variantId, Math.max(1, num))
                    }}
                    size="sm"
                    radius="lg"
                    classNames={{
                      base: "w-10 lg:w-12",
                      input: "text-center text-xs",
                      inputWrapper: "h-5 lg:h-6",
                    }}
                  />

                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    radius="lg"
                    onPress={() => onUpdateQuantity(variantId, item.quantity + 1)}
                    className="w-5 h-5 min-w-5 lg:min-w-6 lg:w-6 lg:h-6"
                  >
                    <Plus size={10} weight="bold" className="lg:w-3 lg:h-3" />
                  </Button>

                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    color="danger"
                    radius="lg"
                    onPress={() => onRemove(variantId)}
                    className="w-5 h-5 ml-auto min-w-5 lg:min-w-6 lg:w-6 lg:h-6"
                  >
                    <Trash size={10} weight="bold" className="lg:w-3 lg:h-3" />
                  </Button>
                </div>
              </div>

              {/* Item Total */}
              <div className="flex-shrink-0 text-right">
                <p className="text-xs font-bold">{itemTotal.toFixed(2)}</p>
              </div>
            </div>
          )
        })}
      </div>

      <Divider className="my-1.5 lg:my-2" />

      {/* Price Summary */}
      <div className="space-y-1 lg:space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-default-600">Subtotal</span>
          <span className="font-semibold">{subtotal.toFixed(2)}</span>
        </div>

        {taxAmount > 0 && (
          <div className="flex justify-between text-xs">
            <span className="text-default-600">Tax</span>
            <span className="font-semibold">{taxAmount.toFixed(2)}</span>
          </div>
        )}

        {serviceCharge > 0 && (
          <div className="flex justify-between text-xs">
            <span className="text-default-600">Service Charge</span>
            <span className="font-semibold">{serviceCharge.toFixed(2)}</span>
          </div>
        )}

        {deliveryCharge > 0 && (
          <div className="flex justify-between text-xs">
            <span className="text-default-600">Delivery Charge</span>
            <span className="font-semibold">{deliveryCharge.toFixed(2)}</span>
          </div>
        )}

        <Divider className="my-1 lg:my-1.5" />

        <div className="flex justify-between text-xs lg:text-sm">
          <span className="font-bold">Total</span>
          <span className="font-bold text-primary">{total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
