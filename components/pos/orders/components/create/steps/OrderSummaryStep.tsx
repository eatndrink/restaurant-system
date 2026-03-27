"use client"

import type { useOrderCreation } from "@/lib/client/hooks/orders"
import type { Order } from "@/lib/shared/types"

import { Button } from "@heroui/button"
import { Kbd } from "@heroui/kbd"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"
import { ShoppingCart, CreditCard, Storefront, Package, Truck, MapPinArea, CheckCircle, Money, WarningCircle } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { OrderItemsList } from "../shared/OrderItemsList"

import { useCreateOrder } from "@/lib/client/queries/order.query"
import { logger } from "@/lib/shared/utils/logger"

interface OrderSummaryStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  onOrderCreated: (order: Order) => void
}

export function OrderSummaryStep({ orderCreation, onOrderCreated }: OrderSummaryStepProps) {
  const createOrderMutation = useCreateOrder()
  const deliveryAddress = orderCreation.orderType === 'DELIVERY'
    ? orderCreation.customerAddress.trim()
    : ''

  const missingFields = orderCreation.getMissingFields()
  const hasMissingFields = missingFields.length > 0
  const isActionDisabled = createOrderMutation.isPending || hasMissingFields

  useHotkeys('enter', () => handleCreateOrder(), {
    enableOnFormTags: false,
    enabled: !isActionDisabled,
  }, [isActionDisabled])

  useHotkeys('p', () => handleCreateAndPay(), {
    enableOnFormTags: false,
    enabled: !isActionDisabled,
  }, [isActionDisabled])

  useHotkeys('r', () => handleCreateAndPrepay(), {
    enableOnFormTags: false,
    enabled: !isActionDisabled,
  }, [isActionDisabled])

  const getOrderTypeIcon = () => {
    switch (orderCreation.orderType) {
      case 'DINE_IN':
        return <Storefront size={16} weight="duotone" />
      case 'TAKEAWAY':
        return <Package size={16} weight="duotone" />
      case 'DELIVERY':
        return <Truck size={16} weight="duotone" />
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
    logger.group('OrderSummaryStep: handleCreateOrder')
    logger.info('1. Starting mutation...')
    try {
      const orderData = {
        type: orderCreation.orderType,
        customerName: orderCreation.customerName || undefined,
        customerPhone: orderCreation.customerPhone || undefined,
        customerAddress: deliveryAddress || undefined,
        deliveryCharge: orderCreation.deliveryChargeAmount || undefined,
        tableId: orderCreation.tableId || undefined,
        responsibleUserId: orderCreation.responsibleUserId || undefined,
        items: Array.from(orderCreation.items.values()).map((item) => ({
          productVariantId: item.selectedVariant.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
      }

      const order = await createOrderMutation.mutateAsync(orderData)
      logger.info('2. Mutation succeeded, calling onOrderCreated...')
      onOrderCreated(order)
      logger.info('3. onOrderCreated called')
      logger.groupEnd()
    } catch {
      logger.error('Mutation failed')
      logger.groupEnd()
    }
  }

  const handleCreateAndPay = () => {
    orderCreation.setIsPrepay(false)
    orderCreation.setIncludePayment(true)
    orderCreation.nextStep()
  }

  const handleCreateAndPrepay = () => {
    orderCreation.setIsPrepay(true)
    orderCreation.setIncludePayment(true)
    orderCreation.nextStep()
  }

  const itemsArray = Array.from(orderCreation.items.values())

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-4">
          <div>
            <h3 className="text-lg font-bold mb-1">Order Summary</h3>
            <p className="text-sm text-default-500">Review your order details before confirming</p>
          </div>

          {/* Missing Fields Warning */}
          {hasMissingFields && (
            <div className="p-3 rounded-lg bg-warning-50 border border-warning-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <WarningCircle size={20} weight="fill" className="text-warning-600 flex-shrink-0" />
                <p className="text-sm text-warning-700">
                  Missing required: {missingFields.map(f => f.label).join(', ')}
                </p>
              </div>
              <Button
                size="sm"
                variant="flat"
                color="warning"
                radius="lg"
                onPress={() => orderCreation.goToStep(3)}
                className="flex-shrink-0 font-semibold"
              >
                Go to Details
              </Button>
            </div>
          )}

          {/* Order Info */}
          <div className="p-3 rounded-lg bg-default-50 space-y-2">
            <h4 className="font-semibold text-sm">Order Information</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-default-500 mb-1">Order Type</p>
                <Chip
                  startContent={getOrderTypeIcon()}
                  variant="flat"
                  color="primary"
                  size="sm"
                >
                  {getOrderTypeLabel()}
                </Chip>
              </div>

              {orderCreation.customerName && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Customer Name</p>
                  <p className="font-semibold text-sm">{orderCreation.customerName}</p>
                </div>
              )}

              {orderCreation.customerPhone && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Customer Number</p>
                  <p className="font-semibold text-sm">{orderCreation.customerPhone}</p>
                </div>
              )}

              {orderCreation.responsibleUserName && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Responsible Staff</p>
                  <p className="font-semibold text-sm">
                    {orderCreation.responsibleUserName}
                    {orderCreation.responsibleUserStaffCode ? ` (${orderCreation.responsibleUserStaffCode})` : ''}
                  </p>
                </div>
              )}

              {deliveryAddress && (
                <div className="md:col-span-2">
                  <p className="text-xs text-default-500 mb-1">Delivery Address</p>
                  <p className="font-semibold text-sm whitespace-pre-line">{deliveryAddress}</p>
                </div>
              )}

              {orderCreation.orderType === 'DELIVERY' && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Delivery Zone</p>
                  {orderCreation.deliveryZone === 'IN_CITY' ? (
                    <Chip
                      startContent={<CheckCircle size={14} weight="fill" />}
                      variant="flat"
                      color="success"
                      size="sm"
                    >
                      In-City — Free Delivery
                    </Chip>
                  ) : (
                    <Chip
                      startContent={<MapPinArea size={14} weight="duotone" />}
                      variant="flat"
                      color="warning"
                      size="sm"
                    >
                      Out-of-City
                    </Chip>
                  )}
                </div>
              )}

              {orderCreation.orderType === 'DELIVERY' && orderCreation.deliveryChargeAmount > 0 && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Delivery Charge</p>
                  <p className="font-semibold text-sm">{orderCreation.deliveryChargeAmount.toFixed(2)}</p>
                </div>
              )}

              {orderCreation.tableNumber && (
                <div>
                  <p className="text-xs text-default-500 mb-1">Table</p>
                  <p className="font-semibold text-sm">{orderCreation.tableNumber}</p>
                </div>
              )}
            </div>
          </div>

          <Divider />

          {/* Order Items */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Items ({itemsArray.length})</h4>
            <OrderItemsList
              items={itemsArray}
              onUpdateQuantity={orderCreation.updateItemQuantity}
              onRemove={orderCreation.removeItem}
              subtotal={orderCreation.subtotal}
              taxAmount={orderCreation.taxAmount}
              serviceCharge={orderCreation.serviceCharge}
              deliveryCharge={orderCreation.deliveryChargeAmount}
              total={orderCreation.total}
            />
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-3 border-t border-default-200 bg-content1">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-2 justify-end">
            <Button
              variant="bordered"
              size="md"
              radius="lg"
              startContent={<ShoppingCart size={18} weight="bold" />}
              onPress={handleCreateOrder}
              isLoading={createOrderMutation.isPending}
              isDisabled={isActionDisabled}
              className="font-semibold"
            >
              Create Order <Kbd className="ml-1">↵</Kbd>
            </Button>

            <Button
              color="success"
              variant="flat"
              size="md"
              radius="lg"
              startContent={<Money size={18} weight="bold" />}
              onPress={handleCreateAndPrepay}
              isDisabled={isActionDisabled}
              className="font-semibold"
            >
              Create & Prepay <Kbd className="ml-1">R</Kbd>
            </Button>

            <Button
              color="primary"
              size="md"
              radius="lg"
              startContent={<CreditCard size={18} weight="bold" />}
              onPress={handleCreateAndPay}
              isDisabled={isActionDisabled}
              className="font-semibold"
            >
              Create & Pay Now <Kbd className="ml-1">P</Kbd>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
