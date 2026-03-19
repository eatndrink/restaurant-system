"use client"

import type { OrderType } from "@/lib/shared/types/order.types"
import type { DeliveryZone } from "@/lib/shared/types/order.types"
import type { useOrderCreation } from "@/lib/client/hooks/orders"

import { Button } from "@heroui/button"
import { Input, Textarea } from "@heroui/input"
import { Kbd } from "@heroui/kbd"
import { RadioGroup, Radio } from "@heroui/radio"
import { Tab, Tabs } from "@heroui/tabs"
import { Chip } from "@heroui/chip"
import { ArrowRight, Storefront, Package, Truck, MapPin, MapPinArea, CheckCircle } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { ResponsibleStaffField } from "../../ResponsibleStaffField"

import { useRadioNavigation } from "@/lib/client/hooks/hotkeys"
import { usePermissions } from "@/lib/client/hooks/usePermissions"

interface OrderInfoStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  portalContainer?: HTMLElement | null
}

export function OrderInfoStep({ orderCreation, portalContainer }: OrderInfoStepProps) {
  const { hasPermission } = usePermissions()
  const canAssignResponsibleStaff = hasPermission('orders.manage')

  const handleContinue = () => {
    orderCreation.nextStep()
  }

  useRadioNavigation({
    options: ['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as const as string[],
    currentValue: orderCreation.orderType,
    onValueChange: (value) => orderCreation.setOrderType(value as OrderType),
  })

  useHotkeys('enter', handleContinue, { enableOnFormTags: false })

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          <div>
            <h3 className="text-lg font-bold mb-1">Order Information</h3>
            <p className="text-sm text-default-500">Select order type, capture customer details, and confirm who owns the service</p>
          </div>

          {/* Order Type Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Order Type <span className="text-danger">*</span>
              </p>
              <div className="flex items-center gap-1 text-xs text-default-400">
                <Kbd>↑</Kbd><Kbd>↓</Kbd> to navigate
              </div>
            </div>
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
            />
          </div>

          {canAssignResponsibleStaff && (
            <ResponsibleStaffField
              value={orderCreation.responsibleUserId ? {
                id: orderCreation.responsibleUserId,
                name: orderCreation.responsibleUserName,
                avatar: orderCreation.responsibleUserAvatar,
                staffCode: orderCreation.responsibleUserStaffCode,
              } : null}
              onChange={orderCreation.setResponsibleStaff}
              isEditable
              helperText="Optional. Pick the waiter, cashier, or delivery staff who should own this order operationally."
              portalContainer={portalContainer}
            />
          )}

          {/* Customer Number */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Customer Number{" "}
              {orderCreation.orderType === "DELIVERY" ? (
                <span className="text-danger">*</span>
              ) : (
                <span className="text-default-400 font-normal">(Optional)</span>
              )}
            </p>
            <Input
              type="number"
              placeholder="Enter customer phone number"
              value={orderCreation.customerPhone}
              onValueChange={orderCreation.setCustomerPhone}
              radius="lg"
            />
          </div>

          {orderCreation.orderType === "DELIVERY" && (
            <>
              {/* Delivery Zone Toggle */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Zone <span className="text-danger">*</span>
                </p>
                <Tabs
                  selectedKey={orderCreation.deliveryZone}
                  onSelectionChange={(key) => orderCreation.setDeliveryZone(key as DeliveryZone)}
                  variant="bordered"
                  radius="lg"
                  size="md"
                  fullWidth
                  classNames={{
                    tabList: "bg-default-100/50",
                    cursor: orderCreation.deliveryZone === "IN_CITY" ? "bg-success-50" : "bg-warning-50",
                  }}
                >
                  <Tab
                    key="IN_CITY"
                    title={
                      <div className="flex items-center gap-1.5">
                        <MapPin size={16} weight="duotone" className={orderCreation.deliveryZone === "IN_CITY" ? "text-success" : ""} />
                        <span className={orderCreation.deliveryZone === "IN_CITY" ? "text-success-700 font-semibold" : ""}>In-City</span>
                      </div>
                    }
                  />
                  <Tab
                    key="OUT_OF_CITY"
                    title={
                      <div className="flex items-center gap-1.5">
                        <MapPinArea size={16} weight="duotone" className={orderCreation.deliveryZone === "OUT_OF_CITY" ? "text-warning-600" : ""} />
                        <span className={orderCreation.deliveryZone === "OUT_OF_CITY" ? "text-warning-700 font-semibold" : ""}>Out-of-City</span>
                      </div>
                    }
                  />
                </Tabs>

                {orderCreation.deliveryZone === "IN_CITY" && (
                  <Chip
                    startContent={<CheckCircle size={14} weight="fill" />}
                    variant="flat"
                    color="success"
                    size="sm"
                    classNames={{ content: "font-medium" }}
                  >
                    Free Delivery
                  </Chip>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Address <span className="text-default-400 font-normal">(Optional)</span>
                </p>
                <Textarea
                  placeholder="Enter delivery address"
                  value={orderCreation.customerAddress}
                  onValueChange={orderCreation.setCustomerAddress}
                  radius="lg"
                  minRows={3}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Charge{" "}
                  {orderCreation.deliveryZone === "IN_CITY" ? (
                    <span className="text-success font-normal">(Free — In-City)</span>
                  ) : (
                    <span className="text-default-400 font-normal">(Optional — required at payment)</span>
                  )}
                </p>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder={orderCreation.deliveryZone === "IN_CITY" ? "Free delivery" : "Enter delivery charge"}
                  value={orderCreation.deliveryCharge}
                  onValueChange={orderCreation.setDeliveryCharge}
                  radius="lg"
                  startContent={<span className="text-default-400">Rs</span>}
                  isDisabled={orderCreation.deliveryZone === "IN_CITY"}
                />
              </div>
            </>
          )}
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
            Continue <Kbd>↵</Kbd>
          </Button>
        </div>
      </div>
    </div>
  )
}
