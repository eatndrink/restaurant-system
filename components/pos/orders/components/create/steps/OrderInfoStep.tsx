"use client"

import type { OrderType } from "@/lib/shared/types/order.types"
import type { useOrderCreation } from "@/lib/client/hooks/orders"

import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { RadioGroup, Radio } from "@heroui/radio"
import { ArrowRight, Storefront, Package, Truck } from "@phosphor-icons/react"


interface OrderInfoStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
}

export function OrderInfoStep({ orderCreation }: OrderInfoStepProps) {
  const handleContinue = () => {
    orderCreation.nextStep()
  }

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          <div>
            <h3 className="text-lg font-bold mb-1">Order Information</h3>
            <p className="text-sm text-default-500">Select order type and enter customer details</p>
          </div>

          {/* Order Type Selection */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Order Type <span className="text-danger">*</span>
            </p>
            <RadioGroup
              value={orderCreation.orderType}
              onValueChange={(value) => orderCreation.setOrderType(value as OrderType)}
              classNames={{
                wrapper: "gap-2",
              }}
            >
              <Radio
                value="DINE_IN"
                classNames={{
                  base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-3 p-3 border-2 border-default-200 data-[selected=true]:border-primary",
                  label: "text-sm font-medium",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Storefront size={20} weight="duotone" className="text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Dine In</div>
                    <div className="text-xs text-default-500">Customer dining at restaurant</div>
                  </div>
                </div>
              </Radio>

              <Radio
                value="TAKEAWAY"
                classNames={{
                  base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-3 p-3 border-2 border-default-200 data-[selected=true]:border-primary",
                  label: "text-sm font-medium",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-warning/10">
                    <Package size={20} weight="duotone" className="text-warning" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Takeaway</div>
                    <div className="text-xs text-default-500">Customer picks up order</div>
                  </div>
                </div>
              </Radio>

              <Radio
                value="DELIVERY"
                classNames={{
                  base: "inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-3 p-3 border-2 border-default-200 data-[selected=true]:border-primary",
                  label: "text-sm font-medium",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-success/10">
                    <Truck size={20} weight="duotone" className="text-success" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Delivery</div>
                    <div className="text-xs text-default-500">Order delivered to customer</div>
                  </div>
                </div>
              </Radio>
            </RadioGroup>
          </div>

          {/* Customer Name */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Customer Name <span className="text-default-400 font-normal">(Optional)</span>
            </p>
            <Input
              placeholder="Enter customer name"
              value={orderCreation.customerName}
              onValueChange={orderCreation.setCustomerName}
              radius="lg"
              size="md"
              classNames={{
                input: "text-sm",
                inputWrapper: "bg-default-100",
              }}
            />
            <p className="text-xs text-default-500">
              Leave blank for quick counter service
            </p>
          </div>
        </div>
      </div>

      {/* Fixed Footer Actions */}
      <div className="px-6 py-3 border-t border-default-200 bg-content1 flex-shrink-0">
        <div className="flex justify-end max-w-2xl mx-auto">
          <Button
            color="primary"
            size="md"
            radius="lg"
            endContent={<ArrowRight size={18} weight="bold" />}
            onPress={handleContinue}
            className="font-semibold"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
