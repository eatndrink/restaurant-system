"use client"

import type { Order } from "@/lib/shared/types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Breadcrumbs, BreadcrumbItem } from "@heroui/breadcrumbs"
import { useRef, useMemo, useEffect } from "react"
import { useHotkeys } from "react-hotkeys-hook"

import { OrderInfoStep } from "./steps/OrderInfoStep"
import { MenuSelectionStep } from "./steps/MenuSelectionStep"
import { CustomerDetailsStep } from "./steps/CustomerDetailsStep"
import { OrderSummaryStep } from "./steps/OrderSummaryStep"
import { PaymentStep } from "./steps/PaymentStep"

import { usePrintFrame } from "@/components/pos/receipts/PrintFrame"
import { KotTicket } from "@/components/pos/receipts/KotTicket"
import { TokenReceipt } from "@/components/pos/receipts/TokenReceipt"
import { BillReceipt } from "@/components/pos/receipts/BillReceipt"
import { buildKotData, buildTokenReceiptData, buildBillReceiptData } from "@/lib/client/utils/receipt.builder"
import { isPrepaidOrder } from "@/lib/shared/types/order.types"
import { useOrderCreation } from "@/lib/client/hooks/orders"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { ALL_ORDER_STEPS } from "@/lib/shared/constants"

interface CreateOrderDrawerProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function CreateOrderDrawer({ isOpen, onOpenChange }: CreateOrderDrawerProps) {
  if (!isOpen) return null

  return <CreateOrderDrawerContent onOpenChange={onOpenChange} />
}

function CreateOrderDrawerContent({ onOpenChange }: { onOpenChange: (isOpen: boolean) => void }) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const { tenantSettings, currentTenant } = useAuthStore()
  const { printContent } = usePrintFrame()

  useHotkeys('escape', () => onOpenChange(false), { enableOnFormTags: false })

  const orderCreation = useOrderCreation({
    taxRate: tenantSettings?.taxRate ?? 0.12,
    serviceCharge: tenantSettings?.serviceCharge ?? 0.1,
    enableTableManagement: tenantSettings?.enableTableManagement,
  })

  useHotkeys('shift+tab', (e) => {
    e.preventDefault()
    orderCreation.previousStep()
  }, { enableOnFormTags: true, enabled: orderCreation.currentStep > 1 })

  useEffect(() => {
    bodyRef.current?.focus()
  }, [orderCreation.currentStep])

  const activeSteps = useMemo(() => {
    const steps = new Set<string>(['ORDER_TYPE', 'MENU_SELECTION', 'CUSTOMER_DETAILS', 'SUMMARY'])

    if (orderCreation.includePayment) {
      steps.add('PAYMENT')
    }

    return steps
  }, [orderCreation.includePayment])

  const currentLogicalStep = orderCreation.getCurrentLogicalStep(orderCreation.currentStep)
  const currentStepIndex = ALL_ORDER_STEPS.findIndex(
    step => step.logicalName === currentLogicalStep
  )

  const handleStepClick = (stepIndex: number, stepLogicalName: string) => {
    const isStepActive = activeSteps.has(stepLogicalName)
    const isPastStep = stepIndex < currentStepIndex

    if (isStepActive && isPastStep) {
      // Map breadcrumb index to step number (both are 0-indexed offset by 1)
      orderCreation.goToStep(stepIndex + 1)
    }
  }

  const renderStep = (onClose: () => void) => {
    const handleOrderCreated = (order: Order) => {
      if (isPrepaidOrder(order)) {
        if (tenantSettings && currentTenant) {
          printContent(<BillReceipt data={buildBillReceiptData(order, tenantSettings, currentTenant.name)} />)
        }
      } else {
        printContent(<KotTicket data={buildKotData(order, false)} />)
        if (order.sessionSequence && currentTenant) {
          setTimeout(() => {
            printContent(<TokenReceipt data={buildTokenReceiptData(order, currentTenant.name)} />)
          }, 500)
        }
      }
      onClose()
    }

    switch (currentLogicalStep) {
      case 'ORDER_TYPE':
        return <OrderInfoStep orderCreation={orderCreation} />
      case 'MENU_SELECTION':
        return <MenuSelectionStep orderCreation={orderCreation} portalContainer={bodyRef.current} />
      case 'CUSTOMER_DETAILS':
        return <CustomerDetailsStep orderCreation={orderCreation} />
      case 'SUMMARY':
        return <OrderSummaryStep orderCreation={orderCreation} onOrderCreated={handleOrderCreated} />
      case 'PAYMENT':
        return <PaymentStep orderCreation={orderCreation} onOrderCreated={handleOrderCreated} />
      default:
        return null
    }
  }

  return (
    <Drawer
      isOpen
      onOpenChange={onOpenChange}
      placement="bottom"
      size="5xl"
      backdrop="blur"
      classNames={{
        base: "h-[95vh]",
        body: "p-0",
      }}
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex items-center justify-start px-4 py-2 border-b border-default-200">
              <h2 className="text-lg font-bold">Create New Order</h2>
            </DrawerHeader>

            <div className="px-4 py-3 border-b border-default-200 flex justify-start">
              <Breadcrumbs
                size="lg"
                radius="lg"
                underline="hover"
                variant="solid"
                itemClasses={{
                  item: [
                    "text-primary-foreground/60 data-[current=true]:text-primary-foreground",
                    "data-[disabled=true]:text-primary-foreground/30 data-[disabled=true]:pointer-events-none",
                    "px-6 py-1",
                  ].join(" "),
                  separator: "text-primary-foreground/40",
                }}
              >
                {ALL_ORDER_STEPS.map((step, index) => {
                  const isCurrent = index === currentStepIndex
                  const isPast = index < currentStepIndex
                  const isFuture = index > currentStepIndex
                  const isActive = activeSteps.has(step.logicalName)
                  const isDisabled = !isActive || isFuture

                  return (
                    <BreadcrumbItem
                      key={step.key}
                      isCurrent={isCurrent && isActive}
                      isDisabled={isDisabled}
                      startContent={step.icon}
                      onPress={() => handleStepClick(index, step.logicalName)}
                      classNames={{
                        item: [
                          isActive && isPast ? "cursor-pointer hover:text-primary-foreground" : "",
                          !isActive ? "opacity-40" : "",
                          isFuture ? "pointer-events-none" : "",
                          isPast ? "text-primary-foreground" : "",
                          isCurrent ? "font-bold" : "",
                          isDisabled ? "pointer-events-none" : "",
                        ].join(" "),
                      }}
                    >
                      <span className="hidden sm:inline">{step.label}</span>
                    </BreadcrumbItem>
                  )
                })}
              </Breadcrumbs>
            </div>

            <DrawerBody className="overflow-y-auto">
              <div ref={bodyRef} tabIndex={-1} className="h-full outline-none">
                {renderStep(onClose)}
              </div>
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
