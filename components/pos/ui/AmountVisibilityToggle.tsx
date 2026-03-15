"use client"

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"

import { useFinancialVisibility } from "@/lib/client/hooks/useFinancialVisibility"

export function AmountVisibilityToggle() {
  const { isAmountVisible, toggleAmountVisibility } = useFinancialVisibility()

  return (
    <Button
      variant="flat"
      color="default"
      radius="lg"
      size="sm"
      startContent={isAmountVisible ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
      aria-label={isAmountVisible ? "Hide financial amounts" : "Show financial amounts"}
      onPress={toggleAmountVisibility}
    >
      {isAmountVisible ? "Hide amounts" : "Show amounts"}
    </Button>
  )
}
