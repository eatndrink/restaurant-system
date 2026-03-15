"use client"

import type { useOrderCreation } from "@/lib/client/hooks/orders"
import type { PaymentMethod } from "@/lib/shared/types/order.types"

import { useState } from "react"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Kbd } from "@heroui/kbd"
import { RadioGroup, Radio } from "@heroui/radio"
import { Divider } from "@heroui/divider"
import { Money, CreditCard, CheckCircle } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { useCreateOrderWithPayment } from "@/lib/client/queries/order.query"
import { useRadioNavigation } from "@/lib/client/hooks/hotkeys"

interface PaymentStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  onClose: () => void
}

export function PaymentStep({ orderCreation, onClose }: PaymentStepProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH')
  const [cashReceived, setCashReceived] = useState('')
  const deliveryAddress = orderCreation.orderType === 'DELIVERY'
    ? orderCreation.customerAddress.trim()
    : ''

  const createOrderWithPaymentMutation = useCreateOrderWithPayment()

  const cashAmount = parseFloat(cashReceived) || 0
  const change = cashAmount - orderCreation.total

  useRadioNavigation({
    options: ['CASH', 'CARD'] as PaymentMethod[],
    currentValue: paymentMethod,
    onValueChange: setPaymentMethod,
  })

  useHotkeys('enter', () => handleConfirmPayment(), {
    enableOnFormTags: false,
    enabled: (paymentMethod === 'CARD' || (paymentMethod === 'CASH' && cashAmount >= orderCreation.total)) && !createOrderWithPaymentMutation.isPending,
  }, [paymentMethod, cashAmount, orderCreation.total, createOrderWithPaymentMutation.isPending])

  const handleConfirmPayment = async () => {
    try {
      const orderData = {
        type: orderCreation.orderType,
        customerName: orderCreation.customerName || undefined,
        customerPhone: orderCreation.customerPhone || undefined,
        customerAddress: deliveryAddress || undefined,
        tableId: orderCreation.tableId || undefined,
        items: Array.from(orderCreation.items.values()).map((item) => ({
          productVariantId: item.selectedVariant.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
        paymentMethod,
        paidAmount: paymentMethod === 'CASH' ? cashAmount : undefined,
      }

      await createOrderWithPaymentMutation.mutateAsync(orderData)
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const canPay =
    paymentMethod === 'CARD' ||
    (paymentMethod === 'CASH' && cashAmount >= orderCreation.total)

  const isProcessing = createOrderWithPaymentMutation.isPending

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h3 className="text-2xl font-bold mb-2">Payment</h3>
            <p className="text-default-500">Select payment method and complete the order</p>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">
                Payment Method <span className="text-danger">*</span>
              </p>
              <div className="flex items-center gap-1 text-xs text-default-400">
                <Kbd>↑</Kbd><Kbd>↓</Kbd> to switch
              </div>
            </div>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              classNames={{
                wrapper: "gap-3",
              }}
            >
              <Radio
                value="CASH"
                classNames={{
                  base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-4 p-4 border-2 border-default-200 data-[selected=true]:border-primary",
                  label: "text-base font-medium",
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success/10">
                    <Money size={24} weight="duotone" className="text-success" />
                  </div>
                  <div>
                    <div className="font-semibold">Cash</div>
                    <div className="text-sm text-default-500">Pay with cash</div>
                  </div>
                </div>
              </Radio>

              <Radio
                value="CARD"
                classNames={{
                  base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-4 p-4 border-2 border-default-200 data-[selected=true]:border-primary",
                  label: "text-base font-medium",
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <CreditCard size={24} weight="duotone" className="text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold">Card</div>
                    <div className="text-sm text-default-500">Credit or debit card</div>
                  </div>
                </div>
              </Radio>
            </RadioGroup>
          </div>

          {/* Cash Amount Input */}
          {paymentMethod === 'CASH' && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">
                Cash Received <span className="text-danger">*</span>
              </p>
              <Input
                type="number"
                placeholder="0.00"
                value={cashReceived}
                onValueChange={setCashReceived}
                startContent={<span className="text-default-400">$</span>}
                radius="lg"
                size="lg"
                classNames={{
                  input: "text-base",
                  inputWrapper: "bg-default-100",
                }}
              />

              {cashAmount > 0 && (
                <div className="p-4 rounded-lg bg-default-50">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-default-600">Change</span>
                    <span className={`text-lg font-bold ${change >= 0 ? 'text-success' : 'text-danger'}`}>
                      ${Math.abs(change).toFixed(2)}
                    </span>
                  </div>
                  {change < 0 && (
                    <p className="text-xs text-danger mt-2">
                      Insufficient amount. Need ${Math.abs(change).toFixed(2)} more.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <Divider />

          {/* Order Total Summary */}
          <div className="p-4 rounded-lg bg-primary-50 border border-primary-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-default-600">Subtotal</span>
              <span className="font-semibold">${orderCreation.subtotal.toFixed(2)}</span>
            </div>

            {orderCreation.taxAmount > 0 && (
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-default-600">Tax</span>
                <span className="font-semibold">${orderCreation.taxAmount.toFixed(2)}</span>
              </div>
            )}

            {orderCreation.serviceCharge > 0 && (
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-default-600">Service Charge</span>
                <span className="font-semibold">${orderCreation.serviceCharge.toFixed(2)}</span>
              </div>
            )}

            <Divider className="my-2" />

            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">Total Amount</span>
              <span className="font-bold text-primary text-2xl">
                ${orderCreation.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-default-200 bg-content1">
        <div className="flex justify-end max-w-2xl mx-auto">
          <Button
            color="primary"
            size="lg"
            radius="lg"
            startContent={<CheckCircle size={20} weight="bold" />}
            onPress={handleConfirmPayment}
            isDisabled={!canPay || isProcessing}
            isLoading={isProcessing}
            className="font-semibold min-w-48"
          >
            Confirm Payment <Kbd className="ml-1">↵</Kbd>
          </Button>
        </div>
      </div>
    </div>
  )
}
