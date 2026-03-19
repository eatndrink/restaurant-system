"use client"

import type { Order, ResponsibleStaffSummary } from "@/lib/shared/types"

import { Chip } from "@heroui/chip"

import { ResponsibleStaffField } from "./ResponsibleStaffField"

interface OrderResponsibleStaffEditorProps {
  order: Order
  responsibleStaffDraft: ResponsibleStaffSummary | null
  onChange: (staff: ResponsibleStaffSummary | null) => void
  portalContainer?: HTMLElement | null
}

export function OrderResponsibleStaffEditor({
  order,
  responsibleStaffDraft,
  onChange,
  portalContainer
}: OrderResponsibleStaffEditorProps) {
  return (
    <div className="max-w-3xl px-6 py-6 mx-auto space-y-6">
      <div className="p-6 border shadow-sm rounded-3xl border-default-200 bg-gradient-to-br from-primary-50 via-content1 to-success-50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-default-500">
              Responsible Staff
            </p>
            <h3 className="mt-2 text-2xl font-bold text-foreground">
              Reassign service ownership
            </h3>
            <p className="max-w-2xl mt-2 text-sm text-default-600">
              Change who is responsible for delivery, table service, and payment follow-up while the order is still active.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Chip size="sm" variant="flat" color="primary">
              {order.type.replace("_", " ")}
            </Chip>
            <Chip size="sm" variant="flat">
              {order.orderNumber}
            </Chip>
          </div>
        </div>
      </div>

      <ResponsibleStaffField
        value={responsibleStaffDraft}
        onChange={onChange}
        isEditable
        helperText="Only active staff from this outlet are available for reassignment."
        portalContainer={portalContainer}
      />
    </div>
  )
}
