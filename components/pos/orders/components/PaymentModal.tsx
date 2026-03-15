"use client"

import type { Order, PaymentMethod } from "@/lib/shared/types"

import { useEffect, useRef, useState } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Tab, Tabs } from "@heroui/tabs"
import { Avatar } from "@heroui/avatar"
import { Divider } from "@heroui/divider"
import { Select, SelectItem } from "@heroui/select"
import { Input } from "@heroui/input"
import { MoneyIcon, CreditCardIcon, CheckCircleIcon, XIcon } from "@phosphor-icons/react"
import { Kbd } from "@heroui/kbd"

import { PaymentDiscountFields } from "./shared/PaymentDiscountFields"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useProcessPayment } from "@/lib/client/queries/order.query"
import { formatOrderDate } from "@/lib/shared/utils/format-date"
import { amountToCents, calculateOrderPricing, getDiscountValidationError } from "@/lib/shared/utils/order-pricing"

interface PaymentModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  order: Order | null
}

const DIGITAL_PAYMENT_METHODS = [
  { value: "JAZZCASH", label: "JazzCash" },
  { value: "EASYPAISA", label: "Easypaisa" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" }
]

const QUICK_AMOUNTS = [20, 50, 100, 200, 500, 1000]

export function PaymentModal({ isOpen, onOpenChange, order }: PaymentModalProps) {
  const { hasPermission } = usePermissions()

  if (!hasPermission('orders.update') || !isOpen || !order) return null

  return <PaymentModalContent onOpenChange={onOpenChange} order={order} />
}

function PaymentModalContent({ onOpenChange, order }: { onOpenChange: (isOpen: boolean) => void; order: Order }) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const cashInputRef = useRef<HTMLInputElement>(null)
  const [paymentType, setPaymentType] = useState<PaymentMethod>("CASH")
  const [cashAmount, setCashAmount] = useState("")
  const [digitalMethod, setDigitalMethod] = useState("")
  const [discountAmount, setDiscountAmount] = useState("")
  const [discountReason, setDiscountReason] = useState("")

  const processPaymentMutation = useProcessPayment()

  const cash = parseFloat(cashAmount) || 0
  const discount = parseFloat(discountAmount) || 0
  const pricing = calculateOrderPricing({
    subtotal: order.subtotal,
    taxAmount: order.taxAmount,
    serviceCharge: order.serviceCharge,
    discount
  })
  const discountError = getDiscountValidationError({
    discount,
    discountReason,
    maxDiscount: pricing.preDiscountTotal
  })
  const cashCents = amountToCents(cash)
  const changeCents = cashCents - pricing.totalCents
  const change = changeCents / 100

  const fillExactAmount = () => {
    setCashAmount(pricing.total.toFixed(2))
    cashInputRef.current?.focus()
  }

  const handleQuickAmount = (amount: number) => {
    setCashAmount(amount.toString())
    cashInputRef.current?.focus()
  }

  useEffect(() => {
    if (paymentType !== "CASH") return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "e" || e.key === "E") {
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
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [paymentType, pricing.total])

  const handleConfirmPayment = async (closeModal: () => void) => {
    if (discountError) {
      return
    }

    const paymentData = {
      paymentMethod: paymentType,
      paidAmount: paymentType === "CASH"
        ? (cashAmount === "" && pricing.totalCents === 0 ? 0 : cash)
        : pricing.total,
      discount: pricing.discount,
      discountReason: discountReason.trim() || undefined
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
    !discountError && (
      paymentType === "CASH"
        ? pricing.totalCents === 0 || cashCents >= pricing.totalCents
        : pricing.totalCents === 0 || digitalMethod !== ""
    )

  const orderDate = formatOrderDate(order.createdAt)
  const customerInitials = order.customerName?.slice(0, 2).toUpperCase() || order.tableNumber || "??"

  return (
    <Modal
      isOpen
      onOpenChange={onOpenChange}
      size="5xl"
      scrollBehavior="inside"
      hideCloseButton
      classNames={{
        base: "max-h-[90vh]",
        body: "p-0"
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center justify-between px-6 py-4 border-b border-default-200">
              <h2 className="text-xl font-bold">Payment</h2>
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

            <ModalBody>
              <div className="grid grid-cols-2 divide-x divide-default-200">
                {/* Left Side - Order Details */}
                <div className="p-6 space-y-4">
                  <div>
                    <p className="mb-2 text-xs text-default-500">Customer Information</p>
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={customerInitials}
                        classNames={{
                          base: "bg-primary text-white font-bold",
                          name: "text-sm"
                        }}
                        radius="lg"
                        size="md"
                      />
                      <div>
                        <p className="font-semibold">{order.customerName || "Walk-in Customer"}</p>
                        <p className="text-xs text-default-500">
                          Order# {order.orderNumber} / {order.type.replace("_", " ")}
                        </p>
                      </div>
                      <p className="ml-auto text-xs text-default-400">{orderDate}</p>
                    </div>
                  </div>

                  <Divider />

                  <div>
                    <p className="mb-3 text-sm font-semibold">Order Details</p>
                    <div className="space-y-2 overflow-y-auto max-h-60">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <div className="flex-1">
                            <p className="font-medium">{item.productName}{item.variantName !== 'Default' ? ` (${item.variantName})` : ''}</p>
                            <p className="text-xs text-default-500">
                              {item.price.toFixed(2)} × {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold">
                            {(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Divider />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-default-600">Subtotal</span>
                      <span className="font-semibold">{order.subtotal.toFixed(2)}</span>
                    </div>

                    {order.taxAmount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-600">Tax</span>
                        <span className="font-semibold">{order.taxAmount.toFixed(2)}</span>
                      </div>
                    )}

                    {order.serviceCharge > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-600">Service Charge</span>
                        <span className="font-semibold">{order.serviceCharge.toFixed(2)}</span>
                      </div>
                    )}

                    {pricing.discount > 0 && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-danger-600">Discount</span>
                          <span className="font-semibold text-danger">-{pricing.discount.toFixed(2)}</span>
                        </div>
                        {discountReason.trim() && (
                          <p className="text-xs text-default-500">
                            Reason: {discountReason.trim()}
                          </p>
                        )}
                      </>
                    )}

                    <Divider />

                    <div className="flex justify-between">
                      <span className="font-bold">Total Payment</span>
                      <span className="text-lg font-bold text-primary">
                        {pricing.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side - Payment Interface */}
                <div className="p-6" ref={bodyRef}>
                  <div className="mb-6">
                    <PaymentDiscountFields
                      discountAmount={discountAmount}
                      discountReason={discountReason}
                      maxDiscount={pricing.preDiscountTotal}
                      errorMessage={discountError}
                      onDiscountAmountChange={setDiscountAmount}
                      onDiscountReasonChange={setDiscountReason}
                    />
                  </div>

                  <Tabs
                    selectedKey={paymentType}
                    onSelectionChange={(key) => setPaymentType(key as "CASH" | "CARD")}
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
                      <div className="mt-6 space-y-4">
                        {/* Cash Input */}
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
                            if (e.key === "Enter" && canPay) handleConfirmPayment(onClose)
                          }}
                          radius="lg"
                          size="lg"
                          classNames={{ input: "text-xl font-semibold" }}
                        />

                        {/* Quick Amount Buttons */}
                        <div className="space-y-2">
                          <Button
                            variant="flat"
                            color="primary"
                            radius="lg"
                            onPress={fillExactAmount}
                            size="sm"
                            className="w-full font-semibold"
                          >
                             {pricing.total.toFixed(2)}&nbsp;
                            <Kbd >E</Kbd>
                          </Button>
                          <div className="grid grid-cols-4 gap-2">
                            {QUICK_AMOUNTS.map((amount) => (
                              <Button
                                key={amount}
                                variant="flat"
                                radius="lg"
                                onPress={() => handleQuickAmount(amount)}
                                size="sm"
                              >
                                {amount}
                              </Button>
                            ))}
                          </div>
                        </div>

                        {/* Change Display */}
                        {cash > 0 && (
                          <div className="p-3 rounded-lg bg-default-100">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-default-600">Change</span>
                              <span className={`text-lg font-bold ${change >= 0 ? 'text-success' : 'text-danger'}`}>
                                {Math.abs(change).toFixed(2)}
                              </span>
                            </div>
                            {change < 0 && (
                              <p className="mt-1 text-xs text-center text-danger">
                                Insufficient amount
                              </p>
                            )}
                          </div>
                        )}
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
                      <div className="mt-6 space-y-6">
                        <div className="text-center">
                          <p className="mb-2 text-sm text-default-600">Total Amount</p>
                          <div className="mb-6 text-4xl font-bold text-primary">
                            {pricing.total.toFixed(2)}
                          </div>
                        </div>

                        <div>
                          <p className="mb-3 text-sm font-semibold">Select Payment Method</p>
                          <Select
                            placeholder="Choose digital payment method"
                            selectedKeys={digitalMethod ? [digitalMethod] : []}
                            onChange={(e) => setDigitalMethod(e.target.value)}
                            radius="lg"
                            size="lg"
                            popoverProps={{ portalContainer: bodyRef.current! }}
                          >
                            {DIGITAL_PAYMENT_METHODS.map((method) => (
                              <SelectItem key={method.value}>
                                {method.label}
                              </SelectItem>
                            ))}
                          </Select>
                        </div>

                        <div className="p-4 border rounded-lg bg-warning-50 border-warning-200">
                          <p className="text-sm text-center text-warning-800">
                            {pricing.totalCents === 0
                              ? 'This order will be fully discounted and marked as paid.'
                              : 'Payment will be marked as completed. Please ensure payment is received before confirming.'}
                          </p>
                        </div>
                      </div>
                    </Tab>
                  </Tabs>
                </div>
              </div>
            </ModalBody>

            <ModalFooter className="px-6 py-4 border-t border-default-200">
              <div className="flex justify-end w-full gap-3">
                <Button
                  variant="flat"
                  radius="lg"
                  size="lg"
                  onPress={onClose}
                >
                  Cancel
                </Button>
                <Button
                  color="primary"
                  radius="lg"
                  size="lg"
                  startContent={<CheckCircleIcon size={20} weight="bold" />}
                  onPress={() => handleConfirmPayment(onClose)}
                  isDisabled={!canPay}
                  isLoading={processPaymentMutation.isPending}
                  className="font-semibold min-w-40"
                >
                  Confirm Payment
                </Button>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
