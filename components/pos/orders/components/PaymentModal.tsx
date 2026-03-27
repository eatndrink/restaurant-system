"use client"

import type { Order, PaymentMethod } from "@/lib/shared/types"
import type { DeliveryZone } from "@/lib/shared/types/order.types"

import { useEffect, useRef, useState, type Key } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Tab, Tabs } from "@heroui/tabs"
import { Accordion, AccordionItem } from "@heroui/accordion"
import { Avatar } from "@heroui/avatar"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { Input } from "@heroui/input"
import { MoneyIcon, CreditCardIcon, CheckCircleIcon, XIcon, MapPin, MapPinArea } from "@phosphor-icons/react"
import { Kbd } from "@heroui/kbd"

import { PaymentAdjustmentsFields } from "./shared/PaymentAdjustmentsFields"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useProcessPayment } from "@/lib/client/queries/order.query"
import { formatOrderDate } from "@/lib/shared/utils/format-date"
import {
  amountToCents,
  calculateOrderPricing,
  getDeliveryChargeValidationError,
  getDiscountValidationError
} from "@/lib/shared/utils/order-pricing"

interface PaymentModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  order: Order | null
  portalContainer?: HTMLElement | null
}

const QUICK_AMOUNTS = [20, 50, 100, 200, 500, 1000]

type AccordionSelection = Set<Key> | "all"

export function PaymentModal({ isOpen, onOpenChange, order, portalContainer }: PaymentModalProps) {
  const { hasPermission } = usePermissions()

  if (!hasPermission('orders.update') || !isOpen || !order) return null

  return <PaymentModalContent onOpenChange={onOpenChange} order={order} portalContainer={portalContainer} />
}

function PaymentModalContent({ onOpenChange, order, portalContainer }: { onOpenChange: (isOpen: boolean) => void; order: Order; portalContainer?: HTMLElement | null }) {
  const cashInputRef = useRef<HTMLInputElement>(null)
  const [paymentType, setPaymentType] = useState<PaymentMethod>("CASH")
  const [cashAmount, setCashAmount] = useState("")
  const [discountAmount, setDiscountAmount] = useState(order.discount > 0 ? order.discount.toFixed(2) : "")
  const [discountReason, setDiscountReason] = useState(order.discountReason ?? "")
  const [deliveryChargeAmount, setDeliveryChargeAmount] = useState(
    order.deliveryCharge > 0 ? order.deliveryCharge.toFixed(2) : ""
  )
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>(
    order.deliveryCharge > 0 ? "OUT_OF_CITY" : "IN_CITY"
  )
  const [isPrepay, setIsPrepay] = useState(false)
  const canShowPrepayToggle = order.status !== "COMPLETED" && order.status !== "CANCELLED"

  const processPaymentMutation = useProcessPayment()

  const cash = parseFloat(cashAmount) || 0
  const discount = parseFloat(discountAmount) || 0
  const deliveryCharge = parseFloat(deliveryChargeAmount) || 0
  const pricing = calculateOrderPricing({
    subtotal: order.subtotal,
    taxAmount: order.taxAmount,
    serviceCharge: order.serviceCharge,
    deliveryCharge,
    discount
  })
  const discountError = getDiscountValidationError({
    discount,
    discountReason,
    maxDiscount: pricing.preDiscountTotal
  })
  const isOutOfCity = deliveryZone === "OUT_OF_CITY"
  const deliveryChargeValidationError = getDeliveryChargeValidationError({
    orderType: order.type,
    deliveryCharge,
    required: order.type === "DELIVERY" && isOutOfCity
  })
  const shouldShowDeliveryChargeError =
    order.type === "DELIVERY" && isOutOfCity &&
    (hasAttemptedSubmit || deliveryChargeAmount.trim().length > 0 || order.deliveryCharge > 0)
  const deliveryChargeError = shouldShowDeliveryChargeError ? deliveryChargeValidationError : null
  const cashCents = amountToCents(cash)
  const changeCents = cashCents - pricing.totalCents
  const change = changeCents / 100
  const orderDate = formatOrderDate(order.createdAt)
  const customerInitials = order.customerName?.slice(0, 2).toUpperCase() || order.tableNumber || "??"
  const basePayable = order.subtotal + order.taxAmount + order.serviceCharge
  const hasAdjustmentValues =
    deliveryChargeAmount.trim().length > 0 ||
    discountAmount.trim().length > 0 ||
    discountReason.trim().length > 0 ||
    order.deliveryCharge > 0 ||
    order.discount > 0

  useEffect(() => {
    if (!hasAdjustmentValues && !deliveryChargeError && !discountError) {
      return
    }

    setExpandedKeys((prev) => (
      prev.has("adjustments")
        ? prev
        : new Set([...Array.from(prev), "adjustments"])
    ))
  }, [deliveryChargeError, discountError, hasAdjustmentValues])

  const handleDeliveryZoneChange = (zone: DeliveryZone) => {
    setDeliveryZone(zone)
    if (zone === "IN_CITY") {
      setDeliveryChargeAmount("")
    }
  }

  const fillExactAmount = () => {
    setCashAmount(pricing.total.toFixed(2))
    cashInputRef.current?.focus()
  }

  const handleQuickAmount = (amount: number) => {
    setCashAmount(amount.toString())
    cashInputRef.current?.focus()
  }

  const handleExpandedKeysChange = (keys: AccordionSelection) => {
    if (keys === "all") {
      setExpandedKeys(new Set(["adjustments", "details"]))
      return
    }

    setExpandedKeys(new Set(Array.from(keys, (key) => String(key))))
  }

  useEffect(() => {
    if (paymentType !== "CASH") return

    const handler = (e: KeyboardEvent) => {
      if (e.key !== "e" && e.key !== "E") return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const activeElement = document.activeElement as HTMLElement | null
      const isEditableElement =
        activeElement?.isContentEditable ||
        activeElement?.tagName === "INPUT" ||
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.tagName === "SELECT"

      if (isEditableElement) return

      e.preventDefault()
      fillExactAmount()
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [paymentType, pricing.total])

  const handleConfirmPayment = async (closeModal: () => void) => {
    setHasAttemptedSubmit(true)

    if (discountError || deliveryChargeValidationError) {
      return
    }

    const paymentData = {
      paymentMethod: paymentType,
      paidAmount: paymentType === "CASH"
        ? (cashAmount === "" && pricing.totalCents === 0 ? 0 : cash)
        : pricing.total,
      deliveryCharge: order.type === "DELIVERY" ? pricing.deliveryCharge : undefined,
      discount: pricing.discount,
      discountReason: discountReason.trim() || undefined,
      prepay: isPrepay
    }

    try {
      await processPaymentMutation.mutateAsync({
        id: order.id,
        data: paymentData
      })
      closeModal()
    } catch {
      // Error handled by mutation
    }
  }

  const canPay =
    !discountError &&
    !deliveryChargeValidationError && (
      paymentType === "CASH"
        ? pricing.totalCents === 0 || cashCents >= pricing.totalCents
        : true
    )

  return (
    <Modal
      isOpen
      onOpenChange={onOpenChange}
      size="4xl"
      scrollBehavior="inside"
      hideCloseButton
      {...(portalContainer && { portalContainer })}
      classNames={{
        base: "max-h-[90vh]",
        body: "p-0"
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center justify-between px-5 py-3 border-b border-default-200">
              <div>
                <h2 className="text-xl font-bold">Payment</h2>
              </div>
              <Button
                isIconOnly
                variant="light"
                radius="lg"
                size="sm"
                onPress={onClose}
              >
                <XIcon size={20} weight="bold" />
              </Button>
            </ModalHeader>

            <ModalBody className="px-0 py-0">
              <div className="mx-auto flex w-full max-w-[54rem] flex-col gap-3 px-4 py-4">
                {canShowPrepayToggle && (
                  <div className="flex items-center justify-between rounded-xl border border-default-200 bg-default-50 px-4 py-2.5">
                    <div>
                      <p className="text-sm font-semibold">Payment Mode</p>
                      <p className="text-xs text-default-500">
                        {isPrepay
                          ? "Collect payment now — order stays active for kitchen processing"
                          : "Collect payment and complete the order"
                        }
                      </p>
                    </div>
                    <Tabs
                      size="sm"
                      selectedKey={isPrepay ? "prepay" : "complete"}
                      onSelectionChange={(key) => setIsPrepay(key === "prepay")}
                      variant="bordered"
                      radius="lg"
                      classNames={{
                        tabList: "bg-default-100"
                      }}
                    >
                      <Tab key="complete" title="Pay & Complete" />
                      <Tab key="prepay" title="Prepay" />
                    </Tabs>
                  </div>
                )}
                <div className="p-4 border shadow-sm rounded-3xl border-default-200 bg-gradient-to-br from-primary-50 via-content1 to-success-50">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-default-500">
                        {pricing.totalCents === 0 ? "Ready To Close" : "Amount Due"}
                      </p>
                      <div className="mt-1.5 whitespace-nowrap text-[2.7rem] font-black leading-none tracking-tight text-foreground">
                        Rs {pricing.total.toFixed(2)}
                      </div>
                      <p className="mt-1.5 text-sm text-default-600">
                        {order.orderNumber} • {order.type.replace("_", " ")} • {order.items.length} {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Chip size="sm" variant="flat" color="warning">
                        {order.paymentStatus === "PENDING" ? "Unpaid" : order.paymentStatus}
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
                    <div className="p-3 border shadow-sm rounded-2xl border-default-200 bg-content1/90">
                      <p className="mb-2.5 text-sm font-semibold text-foreground">Payment Method</p>

                      <Tabs
                        selectedKey={paymentType}
                        onSelectionChange={(key) => setPaymentType(key as PaymentMethod)}
                        variant="bordered"
                        radius="lg"
                        classNames={{
                          tabList: "w-full",
                          tab: "flex-1"
                        }}
                      >
                        <Tab
                          key="CASH"
                          title={
                            <div className="flex items-center gap-2">
                              <MoneyIcon size={18} weight="duotone" />
                              <span>Cash</span>
                            </div>
                          }
                        >
                          <div className="mt-3 space-y-3">
                            <Input
                              ref={cashInputRef}
                              type="number"
                              min={0}
                              step="0.01"
                              label="Cash Received"
                              placeholder="0.00"
                              startContent={<span className="text-sm text-default-500">Rs</span>}
                              value={cashAmount}
                              onValueChange={setCashAmount}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && canPay) {
                                  handleConfirmPayment(onClose)
                                }
                              }}
                              radius="lg"
                              size="md"
                              classNames={{
                                input: "text-lg font-semibold",
                                inputWrapper: "bg-default-50"
                              }}
                            />

                            <div className="space-y-2">
                              <Button
                                variant="flat"
                                color="primary"
                                radius="lg"
                                onPress={fillExactAmount}
                                className="justify-between w-full gap-3 px-4 text-sm font-semibold h-11"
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
                                    onPress={() => handleQuickAmount(amount)}
                                    size="sm"
                                    className="h-9"
                                  >
                                    {amount}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            <div className="p-3 border rounded-2xl border-default-200 bg-default-50">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                                    {pricing.totalCents === 0 ? "No Cash Needed" : changeCents >= 0 ? "Change" : "Still Needed"}
                                  </p>
                                  <p className="mt-1 text-sm text-default-500">
                                    {pricing.totalCents === 0
                                      ? "Adjustments bring this payment down to zero."
                                      : changeCents >= 0
                                        ? "Customer has given enough cash."
                                        : "Cash received is short of the total due."}
                                  </p>
                                </div>

                                <div className={`min-w-fit whitespace-nowrap text-right text-xl font-bold leading-none ${pricing.totalCents === 0 || changeCents >= 0 ? "text-success" : "text-danger"}`}>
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
                              <CreditCardIcon size={18} weight="duotone" />
                              <span>Card</span>
                            </div>
                          }
                        >
                          <div className="p-3 mt-3 border rounded-2xl border-default-200 bg-default-50">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                              Card Settlement
                            </p>
                            <div className="mt-2 whitespace-nowrap text-[2rem] font-black leading-none tracking-tight text-primary">
                              Rs {pricing.total.toFixed(2)}
                            </div>
                            <p className="mt-2 text-sm text-default-600">
                              {pricing.totalCents === 0
                                ? "This order will close at zero after adjustments are applied."
                                : "Use this when the outlet has already collected the amount digitally or by card."}
                            </p>
                          </div>
                        </Tab>
                      </Tabs>
                    </div>

                    <div className="p-3 border shadow-sm rounded-2xl border-default-200 bg-content1/90">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-default-500">
                        Settlement Snapshot
                      </p>

                      <div className="mt-3 space-y-2.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-default-600">Order + tax + service</span>
                          <span className="font-semibold whitespace-nowrap">Rs {basePayable.toFixed(2)}</span>
                        </div>

                        {pricing.deliveryCharge > 0 && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-default-600">Delivery charge</span>
                            <span className="font-semibold whitespace-nowrap">Rs {pricing.deliveryCharge.toFixed(2)}</span>
                          </div>
                        )}

                        {pricing.discount > 0 && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-danger-600">Discount</span>
                            <span className="font-semibold whitespace-nowrap text-danger">-Rs {pricing.discount.toFixed(2)}</span>
                          </div>
                        )}

                        <Divider />

                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Total due</span>
                          <span className="text-lg font-bold whitespace-nowrap text-primary">
                            Rs {pricing.total.toFixed(2)}
                          </span>
                        </div>

                        {paymentType === "CASH" && (
                          <div className="rounded-2xl bg-default-50 p-2.5 text-sm text-default-600">
                            <div className="flex items-center justify-between">
                              <span>Received</span>
                              <span className="font-semibold whitespace-nowrap">Rs {cash.toFixed(2)}</span>
                            </div>
                            {cashAmount !== "" && (
                              <div className="flex items-center justify-between mt-2">
                                <span>{changeCents >= 0 ? "Change" : "Outstanding"}</span>
                                <span className={`whitespace-nowrap font-semibold ${changeCents >= 0 ? "text-success" : "text-danger"}`}>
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
                  <AccordionItem
                    key="adjustments"
                    aria-label="Adjustments"
                    title={
                      <div className="flex flex-wrap items-center justify-between w-full gap-2 pr-2">
                        <div>
                          <p className="text-sm font-semibold">Adjustments</p>
                          <p className="text-xs text-default-500">Delivery charge and order discount stay here.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {order.type === "DELIVERY" && isOutOfCity && pricing.deliveryCharge === 0 && (
                            <Chip size="sm" variant="flat" color="warning">
                              Delivery required
                            </Chip>
                          )}
                          {order.type === "DELIVERY" && !isOutOfCity && (
                            <Chip size="sm" variant="flat" color="success">
                              Free Delivery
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
                    {order.type === "DELIVERY" && (
                      <div className="mb-3 space-y-2">
                        <p className="text-xs font-semibold text-foreground">Delivery Zone</p>
                        <Tabs
                          selectedKey={deliveryZone}
                          onSelectionChange={(key) => handleDeliveryZoneChange(key as DeliveryZone)}
                          variant="bordered"
                          radius="lg"
                          size="sm"
                          fullWidth
                          classNames={{
                            tabList: "bg-default-100/50",
                            cursor: deliveryZone === "IN_CITY" ? "bg-success-50" : "bg-warning-50",
                          }}
                        >
                          <Tab
                            key="IN_CITY"
                            title={
                              <div className="flex items-center gap-1.5">
                                <MapPin size={14} weight="duotone" className={deliveryZone === "IN_CITY" ? "text-success" : ""} />
                                <span className={deliveryZone === "IN_CITY" ? "text-success-700 font-semibold" : ""}>In-City</span>
                              </div>
                            }
                          />
                          <Tab
                            key="OUT_OF_CITY"
                            title={
                              <div className="flex items-center gap-1.5">
                                <MapPinArea size={14} weight="duotone" className={deliveryZone === "OUT_OF_CITY" ? "text-warning-600" : ""} />
                                <span className={deliveryZone === "OUT_OF_CITY" ? "text-warning-700 font-semibold" : ""}>Out-of-City</span>
                              </div>
                            }
                          />
                        </Tabs>
                      </div>
                    )}
                    <PaymentAdjustmentsFields
                      orderType={order.type}
                      deliveryZone={deliveryZone}
                      deliveryChargeAmount={deliveryChargeAmount}
                      deliveryChargeError={deliveryChargeError}
                      onDeliveryChargeChange={setDeliveryChargeAmount}
                      discountAmount={discountAmount}
                      discountReason={discountReason}
                      maxDiscount={pricing.preDiscountTotal}
                      discountError={discountError}
                      onDiscountAmountChange={setDiscountAmount}
                      onDiscountReasonChange={setDiscountReason}
                    />
                  </AccordionItem>

                  <AccordionItem
                    key="details"
                    aria-label="Order details"
                    title={
                      <div className="flex flex-wrap items-center justify-between w-full gap-2 pr-2">
                        <div>
                          <p className="text-sm font-semibold">Order Details</p>
                          <p className="text-xs text-default-500">Customer, line items, and pricing breakdown.</p>
                        </div>
                        <Chip size="sm" variant="flat">
                          {order.items.length} {order.items.length === 1 ? "item" : "items"}
                        </Chip>
                      </div>
                    }
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3 p-4 border rounded-2xl border-default-200 bg-default-50">
                        <Avatar
                          name={customerInitials}
                          classNames={{
                            base: "bg-primary text-white font-bold",
                            name: "text-sm"
                          }}
                          radius="lg"
                          size="md"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold">{order.customerName || "Walk-in Customer"}</p>
                          <p className="text-xs text-default-500">
                            {order.customerPhone || "No phone added"}{order.customerAddress ? ` • ${order.customerAddress}` : ""}
                          </p>
                        </div>

                        <div className="text-xs text-right text-default-500">
                          <p>{order.type.replace("_", " ")}</p>
                          <p>{orderDate}</p>
                        </div>
                      </div>

                      <div className="p-4 border rounded-2xl border-default-200 bg-content1">
                        <div className="space-y-3">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium">
                                  {item.productName}{item.variantName !== "Default" ? ` (${item.variantName})` : ""}
                                </p>
                                <p className="text-xs text-default-500">
                                  {item.quantity} × {item.price.toFixed(2)}
                                </p>
                              </div>
                              <p className="font-semibold">{(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 border rounded-2xl border-default-200 bg-default-50">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-default-600">Subtotal</span>
                            <span className="font-semibold">Rs {order.subtotal.toFixed(2)}</span>
                          </div>

                          {order.taxAmount > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-default-600">Tax</span>
                              <span className="font-semibold">Rs {order.taxAmount.toFixed(2)}</span>
                            </div>
                          )}

                          {order.serviceCharge > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-default-600">Service Charge</span>
                              <span className="font-semibold">Rs {order.serviceCharge.toFixed(2)}</span>
                            </div>
                          )}

                          {pricing.deliveryCharge > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-default-600">Delivery Charge</span>
                              <span className="font-semibold">Rs {pricing.deliveryCharge.toFixed(2)}</span>
                            </div>
                          )}

                          {pricing.discount > 0 && (
                            <>
                              <div className="flex justify-between text-sm">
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

                          <div className="flex justify-between text-base">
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
            </ModalBody>

            <ModalFooter className="px-5 py-3 border-t border-default-200 bg-content1">
              <div className="mx-auto flex w-full max-w-[54rem] justify-end gap-3">
                <Button
                  variant="flat"
                  radius="lg"
                  size="md"
                  onPress={onClose}
                >
                  Cancel
                </Button>
                <Button
                  color={isPrepay ? "success" : "primary"}
                  radius="lg"
                  size="md"
                  startContent={<CheckCircleIcon size={20} weight="bold" />}
                  onPress={() => handleConfirmPayment(onClose)}
                  isDisabled={!canPay}
                  isLoading={processPaymentMutation.isPending}
                  className="font-semibold min-w-40"
                >
                  {isPrepay ? "Confirm Prepayment" : "Confirm Payment"}
                </Button>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
