"use client"

import type { Order } from "@/lib/shared/types"

import { Card, CardHeader, CardBody } from "@heroui/card"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Divider } from "@heroui/divider"
import { TrashIcon, MinusIcon, PlusIcon, ShoppingCartIcon } from "@phosphor-icons/react"

interface OrderItemsManagerProps {
  order: Order
  onAddItems?: () => void
  onUpdateQuantity?: (itemId: string, quantity: number) => void
  onRemoveItem?: (itemId: string) => void
  isEditable?: boolean
}

export function OrderItemsManager({
  order,
  onAddItems,
  onUpdateQuantity,
  onRemoveItem,
  isEditable = true
}: OrderItemsManagerProps) {
  const canEdit = isEditable && order.status !== "COMPLETED" && order.status !== "CANCELLED"

  return (
    <Card radius="lg" shadow="sm">
      <CardHeader className="flex items-center justify-between px-4 py-3">
        <h3 className="text-sm font-bold">Order Items</h3>
        {canEdit && onAddItems && (
          <Button
            size="sm"
            color="primary"
            variant="flat"
            radius="lg"
            startContent={<ShoppingCartIcon size={16} weight="bold" />}
            onPress={onAddItems}
          >
            Add Items
          </Button>
        )}
      </CardHeader>

      <Divider />

      <CardBody className="p-4">
        {order.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="text-5xl mb-2">🛒</div>
            <p className="text-sm text-default-500">No items in this order</p>
          </div>
        ) : (
          <div className="space-y-3">
            {order.items.map((item) => {
              const itemTotal = item.price * item.quantity

              return (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-lg bg-default-50"
                >
                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <h5 className="font-semibold text-sm line-clamp-1">
                      {item.productName}{item.variantName !== 'Default' ? ` (${item.variantName})` : ''}
                    </h5>
                    <p className="text-xs text-default-500">
                      ${item.price.toFixed(2)} each
                    </p>

                    {item.notes && (
                      <p className="text-xs text-default-400 mt-1 italic">
                        Note: {item.notes}
                      </p>
                    )}

                    {/* Quantity Controls */}
                    {canEdit && onUpdateQuantity ? (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          isIconOnly
                          size="sm"
                          variant="flat"
                          radius="lg"
                          onPress={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          isDisabled={item.quantity <= 1}
                          className="min-w-6 w-6 h-6"
                        >
                          <MinusIcon size={12} weight="bold" />
                        </Button>

                        <Input
                          type="number"
                          value={item.quantity.toString()}
                          onValueChange={(value) => {
                            const num = parseInt(value) || 1
                            onUpdateQuantity(item.id, Math.max(1, num))
                          }}
                          size="sm"
                          radius="lg"
                          classNames={{
                            base: "w-16",
                            input: "text-center text-xs",
                            inputWrapper: "h-6"
                          }}
                        />

                        <Button
                          isIconOnly
                          size="sm"
                          variant="flat"
                          radius="lg"
                          onPress={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="min-w-6 w-6 h-6"
                        >
                          <PlusIcon size={12} weight="bold" />
                        </Button>

                        {canEdit && onRemoveItem && (
                          <Button
                            isIconOnly
                            size="sm"
                            variant="flat"
                            color="danger"
                            radius="lg"
                            onPress={() => onRemoveItem(item.id)}
                            className="ml-auto min-w-6 w-6 h-6"
                          >
                            <TrashIcon size={12} weight="bold" />
                          </Button>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-default-600 mt-2">
                        Quantity: {item.quantity}
                      </p>
                    )}
                  </div>

                  {/* Item Total */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm">${itemTotal.toFixed(2)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardBody>
    </Card>
  )
}
