"use client"

import type { CartItem } from "../useOrderCreation"

import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Divider } from "@heroui/divider"
import { Trash, Minus, Plus } from "@phosphor-icons/react"
import Image from "next/image"


interface OrderItemsListProps {
  items: CartItem[]
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  subtotal: number
  taxAmount: number
  serviceCharge: number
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
  total,
  className,
}: OrderItemsListProps) {
  if (items.length === 0) {
    return (
      <div className={className}>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="text-6xl mb-3">🛒</div>
          <p className="text-default-500">No items added yet</p>
          <p className="text-sm text-default-400 mt-1">
            Select items from the menu
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Items List */}
      <div className="space-y-3 mb-4">
        {items.map((item) => {
          const itemTotal = item.product.price * item.quantity

          return (
            <div
              key={item.product.id}
              className="flex gap-3 p-3 rounded-lg bg-default-50 hover:bg-default-100 transition-colors"
            >
              {/* Product Image */}
              <div className="w-16 h-16 rounded-lg bg-default-200 overflow-hidden flex-shrink-0">
                {item.product.image ? (
                  <Image
                    src={item.product.image}
                    alt={item.product.name}

                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-default-400">
                    <span className="text-2xl">🍽️</span>
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <h5 className="font-semibold text-sm line-clamp-1">
                  {item.product.name}
                </h5>
                <p className="text-xs text-default-500">
                  ${item.product.price.toFixed(2)} each
                </p>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    radius="lg"
                    onPress={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                  >
                    <Minus size={14} weight="bold" />
                  </Button>

                  <Input
                    type="number"
                    value={item.quantity.toString()}
                    onValueChange={(value) => {
                      const num = parseInt(value) || 1
                      onUpdateQuantity(item.product.id, Math.max(1, num))
                    }}
                    size="sm"
                    radius="lg"
                    classNames={{
                      base: "w-16",
                      input: "text-center",
                      inputWrapper: "h-8",
                    }}
                  />

                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    radius="lg"
                    onPress={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                  >
                    <Plus size={14} weight="bold" />
                  </Button>

                  <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    color="danger"
                    radius="lg"
                    onPress={() => onRemove(item.product.id)}
                    className="ml-auto"
                  >
                    <Trash size={14} weight="bold" />
                  </Button>
                </div>
              </div>

              {/* Item Total */}
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-sm">${itemTotal.toFixed(2)}</p>
              </div>
            </div>
          )
        })}
      </div>

      <Divider className="my-4" />

      {/* Price Summary */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-default-600">Subtotal</span>
          <span className="font-semibold">${subtotal.toFixed(2)}</span>
        </div>

        {taxAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-default-600">Tax</span>
            <span className="font-semibold">${taxAmount.toFixed(2)}</span>
          </div>
        )}

        {serviceCharge > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-default-600">Service Charge</span>
            <span className="font-semibold">${serviceCharge.toFixed(2)}</span>
          </div>
        )}

        <Divider className="my-2" />

        <div className="flex justify-between text-base">
          <span className="font-bold">Total</span>
          <span className="font-bold text-primary text-lg">${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
