"use client"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { X, CaretLeft } from "@phosphor-icons/react"
import { useMemo } from "react"

import { useOrderCreation } from "./useOrderCreation"
import { StepIndicator } from "./shared/StepIndicator"
import { OrderInfoStep } from "./steps/OrderInfoStep"
import { TableSelectionStep } from "./steps/TableSelectionStep"
import { MenuSelectionStep } from "./steps/MenuSelectionStep"
import { OrderSummaryStep } from "./steps/OrderSummaryStep"
import { PaymentStep } from "./steps/PaymentStep"

interface CreateOrderDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateOrderDrawer({ isOpen, onClose }: CreateOrderDrawerProps) {
  const orderCreation = useOrderCreation({ taxRate: 0.12, serviceCharge: 0.1 }) // TODO: Get from tenant settings

  // Build steps - always show all steps but mark some as disabled
  const steps = useMemo(() => {
    const allSteps = [
      {
        number: 1,
        label: "Order Info",
        isActive: false,
        isCompleted: false,
        isDisabled: false,
      },
      {
        number: 2,
        label: "Table",
        isActive: false,
        isCompleted: false,
        isDisabled: orderCreation.orderType !== 'DINE_IN', // Disable for non-dine-in
      },
      {
        number: 3,
        label: "Menu",
        isActive: false,
        isCompleted: false,
        isDisabled: false,
      },
      {
        number: 4,
        label: "Summary",
        isActive: false,
        isCompleted: false,
        isDisabled: false,
      },
      {
        number: 5,
        label: "Payment",
        isActive: false,
        isCompleted: false,
        isDisabled: !orderCreation.includePayment,
      },
    ]

    // Set active and completed states
    return allSteps.map((step, index) => ({
      ...step,
      isActive: index + 1 === orderCreation.currentStep,
      isCompleted: orderCreation.completedSteps.has(index + 1),
    }))
  }, [orderCreation.orderType, orderCreation.currentStep, orderCreation.completedSteps, orderCreation.includePayment])

  const handleClose = () => {
    orderCreation.reset()
    onClose()
  }

  const handleBack = () => {
    if (orderCreation.currentStep === 1) {
      handleClose()
    } else {
      orderCreation.previousStep()
    }
  }

  // Render current step
  const renderStep = () => {
    let actualStep = orderCreation.currentStep

    // Adjust step number if no table selection (takeaway/delivery)
    if (orderCreation.orderType !== 'DINE_IN' && orderCreation.currentStep >= 2) {
      actualStep = orderCreation.currentStep + 1
    }

    switch (actualStep) {
      case 1:
        return <OrderInfoStep orderCreation={orderCreation} />
      case 2:
        return <TableSelectionStep orderCreation={orderCreation} />
      case 3:
        return <MenuSelectionStep orderCreation={orderCreation} />
      case 4:
        return <OrderSummaryStep orderCreation={orderCreation} onClose={handleClose} />
      case 5:
        return <PaymentStep orderCreation={orderCreation} onClose={handleClose} />
      default:
        return null
    }
  }

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      placement="bottom"
      size="5xl"
      hideCloseButton
      classNames={{
        base: "h-[95vh]",
        body: "p-0",
      }}
    >
      <DrawerContent>
        <DrawerHeader className="flex items-center justify-between px-6 py-4 border-b border-default-200">
          <Button
            isIconOnly
            variant="light"
            radius="lg"
            onPress={handleBack}
          >
            {orderCreation.currentStep === 1 ? (
              <X size={24} weight="bold" />
            ) : (
              <CaretLeft size={24} weight="bold" />
            )}
          </Button>

          <h2 className="text-xl font-bold">Create New Order</h2>

          {/* <Button
            isIconOnly
            variant="light"
            radius="lg"
            onPress={handleClose}
          >
            <X size={24} weight="bold" />
          </Button> */}
        </DrawerHeader>

        {/* Step Indicator */}
        <StepIndicator steps={steps} />

        {/* Step Content */}
        <DrawerBody className="overflow-y-auto">
          {renderStep()}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
