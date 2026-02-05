"use client"

import { Check } from "@phosphor-icons/react"
import { cn } from "@heroui/theme"

interface Step {
  number: number
  label: string
  isActive: boolean
  isCompleted: boolean
  isDisabled?: boolean
}

interface StepIndicatorProps {
  steps: Step[]
}

export function StepIndicator({ steps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between w-full px-4 py-2 border-b border-default-200">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center flex-1">
          <div className="flex items-center gap-2">
            {/* Step Circle */}
            <div
              className={cn(
                "flex items-center justify-center w-6 h-6 rounded-full font-semibold text-xs transition-all duration-200",
                step.isDisabled && "opacity-30",
                !step.isDisabled && step.isCompleted && "bg-primary text-primary-foreground",
                !step.isDisabled && step.isActive && !step.isCompleted && "bg-primary text-primary-foreground ring-2 ring-primary/20",
                !step.isDisabled && !step.isActive && !step.isCompleted && "bg-default-200 text-default-500"
              )}
            >
              {step.isCompleted ? <Check size={12} weight="bold" /> : step.number}
            </div>

            {/* Step Label */}
            <span
              className={cn(
                "text-xs font-medium transition-all duration-200 hidden sm:inline",
                step.isDisabled && "opacity-30",
                !step.isDisabled && step.isActive && "text-foreground font-semibold",
                !step.isDisabled && !step.isActive && "text-default-500"
              )}
            >
              {step.label}
            </span>
          </div>

          {/* Connector Line */}
          {index < steps.length - 1 && (
            <div className={cn("flex-1 h-0.5 mx-2 bg-default-200 transition-all duration-200", step.isDisabled && "opacity-30")}>
              <div
                className={cn(
                  "h-full transition-all duration-300",
                  step.isCompleted ? "bg-primary w-full" : "bg-transparent w-0"
                )}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
