"use client"

import type { useOrderCreation } from "../useOrderCreation"

import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"
import { ShoppingCart, CreditCard, Storefront, Package, Truck } from "@phosphor-icons/react"

import { OrderItemsList } from "../shared/OrderItemsList"

import { useCreateOrder } from "@/lib/client/queries/order.query"

interface OrderSummaryStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  onClose: () => void
}

export function OrderSummaryStep({ orderCreation, onClose }: OrderSummaryStepProps) {
  const createOrderMutation = useCreateOrder()

  const getOrderTypeIcon = () => {
    switch (orderCreation.orderType) {
      case 'DINE_IN':
        return <Storefront size={20} weight="duotone" />
      case 'TAKEAWAY':
        return <Package size={20} weight="duotone" />
      case 'DELIVERY':
        return <Truck size={20} weight="duotone" />
    }
  }

  const getOrderTypeLabel = () => {
    switch (orderCreation.orderType) {
      case 'DINE_IN':
        return 'Dine In'
      case 'TAKEAWAY':
        return 'Takeaway'
      case 'DELIVERY':
        return 'Delivery'
    }
  }

  const handleCreateOrder = async () => {
    try {
      const orderData = {
        type: orderCreation.orderType,
        customerName: orderCreation.customerName || undefined,
        tableId: orderCreation.tableId || undefined,
        items: Array.from(orderCreation.items.values()).map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
      }

      await createOrderMutation.mutateAsync(orderData)
      orderCreation.reset()
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleCreateAndPay = () => {
    orderCreation.setIncludePayment(true)
    orderCreation.nextStep()
  }

  const itemsArray = Array.from(orderCreation.items.values())

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">Order Summary</h3>
            <p className="text-default-500">Review your order details before confirming</p>
          </div>

          {/* Order Info */}
          <div className="p-4 rounded-lg bg-default-50 space-y-3">
            <h4 className="font-semibold">Order Information</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-default-500 mb-1">Order Type</p>
                <Chip
                  startContent={getOrderTypeIcon()}
                  variant="flat"
                  color="primary"
                  size="lg"
                >
                  {getOrderTypeLabel()}
                </Chip>
              </div>

              {orderCreation.customerName && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Customer Name</p>
                  <p className="font-semibold">{orderCreation.customerName}</p>
                </div>
              )}

              {orderCreation.tableId && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Table</p>
                  <p className="font-semibold">Table {orderCreation.tableId}</p>
                </div>
              )}
            </div>
          </div>

          <Divider />

          {/* Order Items */}
          <div>
            <h4 className="font-semibold mb-4">Items ({itemsArray.length})</h4>
            <OrderItemsList
              items={itemsArray}
              onUpdateQuantity={orderCreation.updateItemQuantity}
              onRemove={orderCreation.removeItem}
              subtotal={orderCreation.subtotal}
              taxAmount={orderCreation.taxAmount}
              serviceCharge={orderCreation.serviceCharge}
              total={orderCreation.total}
            />
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-default-200 bg-content1">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <Button
              variant="bordered"
              size="lg"
              radius="lg"
              startContent={<ShoppingCart size={20} weight="bold" />}
              onPress={handleCreateOrder}
              isLoading={createOrderMutation.isPending}
              isDisabled={createOrderMutation.isPending}
              className="font-semibold sm:min-w-48"
            >
              Create Order
            </Button>

            <Button
              color="primary"
              size="lg"
              radius="lg"
              startContent={<CreditCard size={20} weight="bold" />}
              onPress={handleCreateAndPay}
              isDisabled={createOrderMutation.isPending}
              className="font-semibold sm:min-w-48"
            >
              Create & Pay Now
            </Button>
          </div>

          <p className="text-xs text-default-500 text-center mt-3">
            Order will be created with PENDING status
          </p>
        </div>
      </div>
    </div>
  )
}
