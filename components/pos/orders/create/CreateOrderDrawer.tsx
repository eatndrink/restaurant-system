"use client"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Breadcrumbs, BreadcrumbItem } from "@heroui/breadcrumbs"
import { useMemo } from "react"

import { useOrderCreation } from "./useOrderCreation"
import { OrderInfoStep } from "./steps/OrderInfoStep"
import { TableSelectionStep } from "./steps/TableSelectionStep"
import { MenuSelectionStep } from "./steps/MenuSelectionStep"
import { OrderSummaryStep } from "./steps/OrderSummaryStep"
import { PaymentStep } from "./steps/PaymentStep"

import { useAuthStore } from "@/lib/client/stores/auth.store"
import { ALL_ORDER_STEPS } from "@/lib/shared/constants"
import { logger } from "@/lib/shared/utils/logger"

interface CreateOrderDrawerProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function CreateOrderDrawer({ isOpen, onOpenChange }: CreateOrderDrawerProps) {
  // Get tenant settings from auth store
  const { tenantSettings } = useAuthStore()

  const orderCreation = useOrderCreation({
    taxRate: tenantSettings?.taxRate ?? 0.12,
    serviceCharge: tenantSettings?.serviceCharge ?? 0.1
  })

  const activeSteps = useMemo(() => {
    const steps = new Set<string>(['ORDER_INFO', 'MENU_SELECTION', 'SUMMARY'])

    if (orderCreation.orderType === 'DINE_IN') {
      steps.add('TABLE_SELECTION')
    }

    if (orderCreation.includePayment) {
      steps.add('PAYMENT')
    }

    return steps
  }, [orderCreation.orderType, orderCreation.includePayment])

  const currentLogicalStep = orderCreation.getCurrentLogicalStep(orderCreation.currentStep)
  const currentStepIndex = ALL_ORDER_STEPS.findIndex(
    step => step.logicalName === currentLogicalStep
  )

  const handleOpenChangeInternal = (open: boolean) => {
    logger.info('CreateOrderDrawer: onOpenChange called with:', open)
    onOpenChange(open)

    // Reset state when drawer closes
    if (!open) {
      logger.info('CreateOrderDrawer: Resetting state after close')
      orderCreation.reset()
    }
  }

  const handleStepClick = (stepIndex: number, stepLogicalName: string) => {
    const isStepActive = activeSteps.has(stepLogicalName)
    const isPastStep = stepIndex < currentStepIndex

    if (isStepActive && isPastStep) {
      const stepsBack = currentStepIndex - stepIndex
      for (let i = 0; i < stepsBack; i++) {
        orderCreation.previousStep()
      }
    }
  }

  const renderStep = (onClose: () => void) => {
    switch (currentLogicalStep) {
      case 'ORDER_INFO':
        return <OrderInfoStep orderCreation={orderCreation} />
      case 'TABLE_SELECTION':
        return <TableSelectionStep orderCreation={orderCreation} />
      case 'MENU_SELECTION':
        return <MenuSelectionStep orderCreation={orderCreation} />
      case 'SUMMARY':
        return <OrderSummaryStep orderCreation={orderCreation} onClose={onClose} />
      case 'PAYMENT':
        return <PaymentStep orderCreation={orderCreation} onClose={onClose} />
      default:
        return null
    }
  }

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={handleOpenChangeInternal}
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
              {renderStep(onClose)}
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
