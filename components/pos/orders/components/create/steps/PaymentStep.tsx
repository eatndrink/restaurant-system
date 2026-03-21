"use client"

import type { useOrderCreation } from "@/lib/client/hooks/orders"
import type { Order, PaymentMethod } from "@/lib/shared/types/order.types"

import { useEffect, useState, type Key } from "react"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Kbd } from "@heroui/kbd"
import { Divider } from "@heroui/divider"
import { Chip } from "@heroui/chip"
import { Accordion, AccordionItem } from "@heroui/accordion"
import { Tab, Tabs } from "@heroui/tabs"
import { Money, CreditCard, CheckCircle } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { PaymentAdjustmentsFields } from "../../shared/PaymentAdjustmentsFields"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useCreateOrderWithPayment } from "@/lib/client/queries/order.query"
import {
  amountToCents,
  calculateOrderPricing,
  getDeliveryChargeValidationError,
  getDiscountValidationError
} from "@/lib/shared/utils/order-pricing"

interface PaymentStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  onOrderCreated: (order: Order) => void
}

const QUICK_AMOUNTS = [20, 50, 100, 200, 500, 1000]

type AccordionSelection = Set<Key> | "all"

export function PaymentStep({ orderCreation, onOrderCreated }: PaymentStepProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH')
  const [cashReceived, setCashReceived] = useState('')
  const [discountAmount, setDiscountAmount] = useState('')
  const [discountReason, setDiscountReason] = useState('')
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const { hasPermission } = usePermissions()
  const deliveryAddress = orderCreation.orderType === 'DELIVERY'
    ? orderCreation.customerAddress.trim()
    : ''
  const canApplyDiscount = hasPermission('orders.update')
  const isOutOfCity = orderCreation.deliveryZone === 'OUT_OF_CITY'
  const showAdjustments = (orderCreation.orderType === 'DELIVERY' && isOutOfCity) || canApplyDiscount

  const createOrderWithPaymentMutation = useCreateOrderWithPayment()

  const cashAmount = parseFloat(cashReceived) || 0
  const discount = canApplyDiscount ? parseFloat(discountAmount) || 0 : 0
  const pricing = calculateOrderPricing({
    subtotal: orderCreation.subtotal,
    taxAmount: orderCreation.taxAmount,
    serviceCharge: orderCreation.serviceCharge,
    deliveryCharge: orderCreation.deliveryChargeAmount,
    discount
  })
  const discountError = canApplyDiscount
    ? getDiscountValidationError({
        discount,
        discountReason,
        maxDiscount: pricing.preDiscountTotal
      })
    : null
  const deliveryChargeValidationError = getDeliveryChargeValidationError({
    orderType: orderCreation.orderType,
    deliveryCharge: orderCreation.deliveryChargeAmount,
    required: orderCreation.orderType === 'DELIVERY' && isOutOfCity
  })
  const shouldShowDeliveryChargeError =
    orderCreation.orderType === 'DELIVERY' && isOutOfCity &&
    (hasAttemptedSubmit || orderCreation.deliveryCharge.trim().length > 0 || orderCreation.deliveryChargeAmount > 0)
  const deliveryChargeError = shouldShowDeliveryChargeError ? deliveryChargeValidationError : null
  const cashCents = amountToCents(cashAmount)
  const changeCents = cashCents - pricing.totalCents
  const change = changeCents / 100
  const itemsArray = Array.from(orderCreation.items.values())
  const basePayable = orderCreation.subtotal + orderCreation.taxAmount + orderCreation.serviceCharge
  const hasAdjustmentValues =
    orderCreation.deliveryCharge.trim().length > 0 ||
    discountAmount.trim().length > 0 ||
    discountReason.trim().length > 0
  const isProcessing = createOrderWithPaymentMutation.isPending

  useEffect(() => {
    if (!showAdjustments || (!hasAdjustmentValues && !deliveryChargeError && !discountError)) {
      return
    }

    setExpandedKeys((prev) => (
      prev.has("adjustments")
        ? prev
        : new Set([...Array.from(prev), "adjustments"])
    ))
  }, [deliveryChargeError, discountError, hasAdjustmentValues, showAdjustments])

  const handleExpandedKeysChange = (keys: AccordionSelection) => {
    if (keys === "all") {
      setExpandedKeys(new Set(["adjustments", "details"]))
      return
    }

    setExpandedKeys(new Set(Array.from(keys, (key) => String(key))))
  }

  const handleFillExactAmount = () => {
    setCashReceived(pricing.total.toFixed(2))
  }

  const handleConfirmPayment = async () => {
    setHasAttemptedSubmit(true)

    if (discountError || deliveryChargeValidationError) {
      return
    }

    try {
      const orderData = {
        type: orderCreation.orderType,
        customerName: orderCreation.customerName || undefined,
        customerPhone: orderCreation.customerPhone || undefined,
        customerAddress: deliveryAddress || undefined,
        deliveryCharge: orderCreation.orderType === 'DELIVERY' ? pricing.deliveryCharge : undefined,
        tableId: orderCreation.tableId || undefined,
        responsibleUserId: orderCreation.responsibleUserId || undefined,
        items: Array.from(orderCreation.items.values()).map((item) => ({
          productVariantId: item.selectedVariant.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
        paymentMethod,
        paidAmount: paymentMethod === 'CASH'
          ? (cashReceived === '' && pricing.totalCents === 0 ? 0 : cashAmount)
          : undefined,
        prepay: orderCreation.isPrepay,
        ...(canApplyDiscount
          ? {
              discount: pricing.discount,
              discountReason: discountReason.trim() || undefined,
            }
          : {})
      }

      const order = await createOrderWithPaymentMutation.mutateAsync(orderData)
      onOrderCreated(order)
    } catch {
      // Error handled by mutation
    }
  }

  const canPay =
    !discountError &&
    !deliveryChargeValidationError && (
      paymentMethod === 'CARD' ||
      pricing.totalCents === 0 ||
      cashCents >= pricing.totalCents
    )

  useHotkeys('enter', () => handleConfirmPayment(), {
    enableOnFormTags: false,
    enabled: canPay && !isProcessing,
  }, [canPay, isProcessing, paymentMethod, cashReceived, discountAmount, discountReason, orderCreation.deliveryCharge])

  useHotkeys('e', (event) => {
    event.preventDefault()
    handleFillExactAmount()
  }, {
    enableOnFormTags: false,
    enabled: paymentMethod === 'CASH' && !isProcessing,
  }, [paymentMethod, isProcessing, pricing.total])

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex w-full max-w-[54rem] flex-col gap-3">
          <div className="rounded-3xl border border-default-200 bg-gradient-to-br from-primary-50 via-content1 to-success-50 p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-default-500">
                  {pricing.totalCents === 0 ? 'Ready To Close' : 'Amount Due'}
                </p>
                <div className="mt-1.5 whitespace-nowrap text-[2.7rem] font-black leading-none tracking-tight text-foreground">
                  Rs {pricing.total.toFixed(2)}
                </div>
                <p className="mt-1.5 text-sm text-default-600">
                  New {orderCreation.orderType.replace('_', ' ')} order • {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Chip size="sm" variant="flat" color="primary">
                  {orderCreation.orderType.replace('_', ' ')}
                </Chip>
                {pricing.deliveryCharge > 0 && (
                  <Chip size="sm" variant="flat" color="primary">
                    Delivery Rs {pricing.deliveryCharge.toFixed(2)}
                  </Chip>
                )}
                {pricing.discount > 0 && (
                  <Chip size="sm" variant="flat" color="danger">
                    Discount Rs {pricing.discount.toFixed(2)}
                  </Chip>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-3 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-2xl border border-default-200 bg-content1/90 p-3 shadow-sm">
                <p className="mb-2.5 text-sm font-semibold text-foreground">Payment Method</p>

                <Tabs
                  selectedKey={paymentMethod}
                  onSelectionChange={(key) => setPaymentMethod(key as PaymentMethod)}
                  variant="bordered"
                  radius="lg"
                  classNames={{
                    tabList: "w-full",
                    tab: "flex-1",
                  }}
                >
                  <Tab
                    key="CASH"
                    title={
                      <div className="flex items-center gap-2">
                        <Money size={18} weight="duotone" />
                        <span>Cash</span>
                      </div>
                    }
                  >
                    <div className="mt-3 space-y-3">
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={cashReceived}
                        onValueChange={setCashReceived}
                        startContent={<span className="text-default-400">Rs</span>}
                        label="Cash Received"
                        radius="lg"
                        size="md"
                        classNames={{
                          input: "text-lg font-semibold",
                          inputWrapper: "bg-default-50",
                        }}
                      />

                      <div className="space-y-2">
                        <Button
                        variant="flat"
                        color="primary"
                        radius="lg"
                        onPress={handleFillExactAmount}
                        className="h-11 w-full justify-between gap-3 px-4 text-sm font-semibold"
                      >
                        <span className="whitespace-nowrap">Use exact amount</span>
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          Rs {pricing.total.toFixed(2)}
                          <Kbd>E</Kbd>
                        </span>
                        </Button>

                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {QUICK_AMOUNTS.map((amount) => (
                            <Button
                              key={amount}
                            variant="flat"
                            radius="lg"
                            onPress={() => setCashReceived(amount.toString())}
                            size="sm"
                            className="h-9"
                          >
                            {amount}
                          </Button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-default-200 bg-default-50 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                              {pricing.totalCents === 0 ? 'No Cash Needed' : changeCents >= 0 ? 'Change' : 'Still Needed'}
                            </p>
                            <p className="mt-1 text-sm text-default-500">
                              {pricing.totalCents === 0
                                ? 'This order is fully covered by adjustments.'
                                : changeCents >= 0
                                  ? 'Cash is enough to settle the order.'
                                  : 'More cash is required before confirming.'}
                            </p>
                          </div>

                          <div className={`min-w-fit whitespace-nowrap text-right text-xl font-bold leading-none ${pricing.totalCents === 0 || changeCents >= 0 ? 'text-success' : 'text-danger'}`}>
                            Rs {Math.abs(change).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Tab>

                  <Tab
                    key="CARD"
                    title={
                      <div className="flex items-center gap-2">
                        <CreditCard size={18} weight="duotone" />
                        <span>Card</span>
                      </div>
                    }
                  >
                    <div className="mt-3 rounded-2xl border border-default-200 bg-default-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                        Card Settlement
                      </p>
                      <div className="mt-2 whitespace-nowrap text-[2rem] font-black leading-none tracking-tight text-primary">
                        Rs {pricing.total.toFixed(2)}
                      </div>
                      <p className="mt-2 text-sm text-default-600">
                        {pricing.totalCents === 0
                          ? 'This order will close at zero after adjustments are applied.'
                          : 'Use card when the outlet already collected the amount digitally.'}
                      </p>
                    </div>
                  </Tab>
                </Tabs>
              </div>

              <div className="rounded-2xl border border-default-200 bg-content1/90 p-3 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                  Settlement Snapshot
                </p>

                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-default-600">Order + tax + service</span>
                    <span className="whitespace-nowrap font-semibold">Rs {basePayable.toFixed(2)}</span>
                  </div>

                  {pricing.deliveryCharge > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-default-600">Delivery charge</span>
                      <span className="whitespace-nowrap font-semibold">Rs {pricing.deliveryCharge.toFixed(2)}</span>
                    </div>
                  )}

                  {pricing.discount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-danger-600">Discount</span>
                      <span className="whitespace-nowrap font-semibold text-danger">-Rs {pricing.discount.toFixed(2)}</span>
                    </div>
                  )}

                  <Divider />

                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Total due</span>
                    <span className="whitespace-nowrap text-lg font-bold text-primary">
                      Rs {pricing.total.toFixed(2)}
                    </span>
                  </div>

                  {paymentMethod === 'CASH' && (
                    <div className="rounded-2xl bg-default-50 p-2.5 text-sm text-default-600">
                      <div className="flex items-center justify-between">
                        <span>Received</span>
                        <span className="whitespace-nowrap font-semibold">Rs {cashAmount.toFixed(2)}</span>
                      </div>
                      {cashReceived !== '' && (
                        <div className="mt-2 flex items-center justify-between">
                          <span>{changeCents >= 0 ? 'Change' : 'Outstanding'}</span>
                          <span className={`whitespace-nowrap font-semibold ${changeCents >= 0 ? 'text-success' : 'text-danger'}`}>
                            Rs {Math.abs(change).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <Accordion
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={expandedKeys}
            onSelectionChange={(keys) => handleExpandedKeysChange(keys as AccordionSelection)}
          >
            {showAdjustments ? (
              <AccordionItem
                key="adjustments"
                aria-label="Adjustments"
                title={
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 pr-2">
                    <div>
                      <p className="text-sm font-semibold">Adjustments</p>
                      <p className="text-xs text-default-500">Delivery charge and discount stay hidden until needed.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {orderCreation.orderType === 'DELIVERY' && isOutOfCity && pricing.deliveryCharge === 0 && (
                        <Chip size="sm" variant="flat" color="warning">
                          Delivery required
                        </Chip>
                      )}
                      {pricing.deliveryCharge > 0 && (
                        <Chip size="sm" variant="flat" color="primary">
                          Delivery Rs {pricing.deliveryCharge.toFixed(2)}
                        </Chip>
                      )}
                      {pricing.discount > 0 && (
                        <Chip size="sm" variant="flat" color="danger">
                          Discount Rs {pricing.discount.toFixed(2)}
                        </Chip>
                      )}
                    </div>
                  </div>
                }
              >
                <PaymentAdjustmentsFields
                  orderType={orderCreation.orderType}
                  deliveryZone={orderCreation.deliveryZone}
                  deliveryChargeAmount={orderCreation.deliveryCharge}
                  deliveryChargeError={deliveryChargeError}
                  onDeliveryChargeChange={orderCreation.orderType === 'DELIVERY' && isOutOfCity ? orderCreation.setDeliveryCharge : undefined}
                  showDiscount={canApplyDiscount}
                  discountAmount={discountAmount}
                  discountReason={discountReason}
                  maxDiscount={pricing.preDiscountTotal}
                  discountError={discountError}
                  onDiscountAmountChange={setDiscountAmount}
                  onDiscountReasonChange={setDiscountReason}
                />
              </AccordionItem>
            ) : null}

            <AccordionItem
              key="details"
              aria-label="Order details"
              title={
                <div className="flex w-full flex-wrap items-center justify-between gap-2 pr-2">
                  <div>
                    <p className="text-sm font-semibold">Order Details</p>
                    <p className="text-xs text-default-500">Customer, items, and pricing context.</p>
                  </div>
                  <Chip size="sm" variant="flat">
                    {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'}
                  </Chip>
                </div>
              }
            >
              <div className="space-y-4">
                <div className="rounded-2xl border border-default-200 bg-default-50 p-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <p className="text-xs text-default-500">Customer</p>
                      <p className="font-semibold">{orderCreation.customerName || 'Walk-in Customer'}</p>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Phone</p>
                      <p className="font-semibold">{orderCreation.customerPhone || 'Not provided'}</p>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Order Type</p>
                      <p className="font-semibold">{orderCreation.orderType.replace('_', ' ')}</p>
                    </div>

                    {orderCreation.tableNumber && (
                      <div>
                        <p className="text-xs text-default-500">Table</p>
                        <p className="font-semibold">{orderCreation.tableNumber}</p>
                      </div>
                    )}

                    {deliveryAddress && (
                      <div className="md:col-span-2">
                        <p className="text-xs text-default-500">Delivery Address</p>
                        <p className="font-semibold whitespace-pre-line">{deliveryAddress}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-default-200 bg-content1 p-4">
                  <div className="space-y-3">
                    {itemsArray.map((item) => {
                      const itemTotal = item.selectedVariant.price * item.quantity
                      const displayName = item.selectedVariant.variantName !== 'Default'
                        ? `${item.product.name} (${item.selectedVariant.variantName})`
                        : item.product.name

                      return (
                        <div key={item.selectedVariant.id} className="flex items-start justify-between gap-3 text-sm">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{displayName}</p>
                            <p className="text-xs text-default-500">
                              {item.quantity} × {item.selectedVariant.price.toFixed(2)}
                            </p>
                          </div>
                          <p className="font-semibold">{itemTotal.toFixed(2)}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-default-200 bg-default-50 p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-default-600">Subtotal</span>
                      <span className="font-semibold">Rs {orderCreation.subtotal.toFixed(2)}</span>
                    </div>

                    {orderCreation.taxAmount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-default-600">Tax</span>
                        <span className="font-semibold">Rs {orderCreation.taxAmount.toFixed(2)}</span>
                      </div>
                    )}

                    {orderCreation.serviceCharge > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-default-600">Service Charge</span>
                        <span className="font-semibold">Rs {orderCreation.serviceCharge.toFixed(2)}</span>
                      </div>
                    )}

                    {pricing.deliveryCharge > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-default-600">Delivery Charge</span>
                        <span className="font-semibold">Rs {pricing.deliveryCharge.toFixed(2)}</span>
                      </div>
                    )}

                    {pricing.discount > 0 && (
                      <>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-danger-600">Discount</span>
                          <span className="font-semibold text-danger">-Rs {pricing.discount.toFixed(2)}</span>
                        </div>
                        {discountReason.trim() && (
                          <p className="text-xs text-default-500">
                            Reason: {discountReason.trim()}
                          </p>
                        )}
                      </>
                    )}

                    <Divider className="my-2" />

                    <div className="flex items-center justify-between text-base">
                      <span className="font-bold">Total Payment</span>
                      <span className="text-lg font-bold text-primary">
                        Rs {pricing.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div className="border-t border-default-200 bg-content1/95 px-5 py-3 backdrop-blur supports-[backdrop-filter]:bg-content1/80">
        <div className="mx-auto flex w-full max-w-[54rem] flex-col gap-2">
          {orderCreation.isPrepay && (
            <p className="text-xs text-success-600">
              Order will continue through kitchen workflow after payment is collected.
            </p>
          )}
          <div className="flex justify-end">
            <Button
              color={orderCreation.isPrepay ? "success" : "primary"}
              size="md"
              radius="lg"
              startContent={<CheckCircle size={20} weight="bold" />}
              onPress={handleConfirmPayment}
              isDisabled={!canPay || isProcessing}
              isLoading={isProcessing}
              className="min-w-44 font-semibold"
            >
              {orderCreation.isPrepay ? 'Confirm Prepayment' : 'Confirm Payment'} <Kbd className="ml-1">↵</Kbd>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
