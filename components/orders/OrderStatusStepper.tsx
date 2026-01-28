"use client"

import type { OrderStatus } from "@/lib/shared/types"
import type { WorkflowTemplate } from "@prisma/client"

import { useMemo } from "react"
import { CheckCircle, Circle, Clock } from "@phosphor-icons/react"

import { WORKFLOW_STATUS_FLOWS } from "@/lib/shared/constants/workflow.constants"
import { ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"

interface OrderStatusStepperProps {
  currentStatus: OrderStatus
  workflowTemplate: WorkflowTemplate
}

export function OrderStatusStepper({ currentStatus, workflowTemplate }: OrderStatusStepperProps) {
  const workflowStatuses = useMemo(() => {
    return WORKFLOW_STATUS_FLOWS[workflowTemplate] || WORKFLOW_STATUS_FLOWS.STANDARD
  }, [workflowTemplate])

  const currentIndex = workflowStatuses.indexOf(currentStatus)

  const getStepState = (index: number) => {
    if (index < currentIndex) return "completed"
    if (index === currentIndex) return "current"
    return "upcoming"
  }

  const getStepIcon = (state: "completed" | "current" | "upcoming") => {
    switch (state) {
      case "completed":
        return <CheckCircle size={24} weight="fill" className="text-success" />
      case "current":
        return <Clock size={24} weight="fill" className="text-primary" />
      case "upcoming":
        return <Circle size={24} weight="regular" className="text-default-300" />
    }
  }

  return (
    <div className="w-full px-4 py-6">
      <div className="flex items-center justify-between max-w-4xl mx-auto">
        {workflowStatuses.map((status, index) => {
          const state = getStepState(index)
          const isLast = index === workflowStatuses.length - 1

          return (
            <div key={status} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-default-100">
                  {getStepIcon(state)}
                </div>
                <span
                  className={`mt-2 text-xs font-medium text-center ${
                    state === "current"
                      ? "text-primary"
                      : state === "completed"
                      ? "text-success"
                      : "text-default-400"
                  }`}
                >
                  {ORDER_STATUS_LABELS[status]}
                </span>
              </div>

              {!isLast && (
                <div className="flex-1 h-0.5 mx-2 bg-default-200 relative top-[-20px]">
                  <div
                    className={`h-full transition-all ${
                      state === "completed" ? "bg-success" : "bg-default-200"
                    }`}
                    style={{
                      width: state === "completed" ? "100%" : "0%"
                    }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
