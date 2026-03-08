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

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useProcessPayment } from "@/lib/client/queries/order.query"
import { formatOrderDate } from "@/lib/shared/utils/format-date"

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

  const processPaymentMutation = useProcessPayment()

  const cash = parseFloat(cashAmount) || 0
  // Compare in integer cents to avoid floating-point precision errors
  const cashCents = Math.round(cash * 100)
  const totalCents = Math.round(order.total * 100)
  const changeCents = cashCents - totalCents
  const change = changeCents / 100

  const fillExactAmount = () => {
    setCashAmount(order.total.toFixed(2))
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
        if (document.activeElement === cashInputRef.current) return
        e.preventDefault()
        fillExactAmount()
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [paymentType, order.total])

  const handleConfirmPayment = async (closeModal: () => void) => {
    const paymentData = {
      paymentMethod: paymentType,
      paidAmount: paymentType === "CASH" ? cash : order.total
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
    paymentType === "CASH"
      ? cashCents >= totalCents
      : digitalMethod !== ""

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
                    <p className="text-xs text-default-500 mb-2">Customer Information</p>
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
                      <p className="text-xs text-default-400 ml-auto">{orderDate}</p>
                    </div>
                  </div>

                  <Divider />

                  <div>
                    <p className="text-sm font-semibold mb-3">Order Details</p>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <div className="flex-1">
                            <p className="font-medium">{item.productName}{item.variantName !== 'Default' ? ` (${item.variantName})` : ''}</p>
                            <p className="text-xs text-default-500">
                              ${item.price.toFixed(2)} × {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Divider />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-default-600">Subtotal</span>
                      <span className="font-semibold">${order.subtotal.toFixed(2)}</span>
                    </div>

                    {order.taxAmount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-600">Tax</span>
                        <span className="font-semibold">${order.taxAmount.toFixed(2)}</span>
                      </div>
                    )}

                    {order.serviceCharge > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-600">Service Charge</span>
                        <span className="font-semibold">${order.serviceCharge.toFixed(2)}</span>
                      </div>
                    )}

                    <Divider />

                    <div className="flex justify-between">
                      <span className="font-bold">Total Payment</span>
                      <span className="font-bold text-primary text-lg">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side - Payment Interface */}
                <div className="p-6" ref={bodyRef}>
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
                          startContent={<span className="text-default-500 text-sm">$</span>}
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
                             {order.total.toFixed(2)}&nbsp;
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
                                ${amount}
                              </Button>
                            ))}
                          </div>
                        </div>

                        {/* Change Display */}
                        {cash > 0 && (
                          <div className="p-3 rounded-lg bg-default-100">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-default-600">Change</span>
                              <span className={`text-lg font-bold ${change >= 0 ? 'text-success' : 'text-danger'}`}>
                                ${Math.abs(change).toFixed(2)}
                              </span>
                            </div>
                            {change < 0 && (
                              <p className="text-xs text-danger mt-1 text-center">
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
                          <p className="text-sm text-default-600 mb-2">Total Amount</p>
                          <div className="text-4xl font-bold text-primary mb-6">
                            ${order.total.toFixed(2)}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-semibold mb-3">Select Payment Method</p>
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

                        <div className="p-4 rounded-lg bg-warning-50 border border-warning-200">
                          <p className="text-sm text-warning-800 text-center">
                            Payment will be marked as completed. Please ensure payment is received before confirming.
                          </p>
                        </div>
                      </div>
                    </Tab>
                  </Tabs>
                </div>
              </div>
            </ModalBody>

            <ModalFooter className="px-6 py-4 border-t border-default-200">
              <div className="flex justify-end gap-3 w-full">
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
