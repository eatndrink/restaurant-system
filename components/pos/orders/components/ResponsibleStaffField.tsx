"use client"

import type { ResponsibleStaffSummary } from "@/lib/shared/types/order.types"

import { useCallback } from "react"
import { Avatar } from "@heroui/avatar"
import { Chip } from "@heroui/chip"
import { Kbd } from "@heroui/kbd"
import { Spinner } from "@heroui/spinner"

import { useAssignableOrderStaff } from "@/lib/client/queries/order.query"
import { useDynamicHotkeys } from "@/lib/client/hooks/hotkeys"

interface ResponsibleStaffFieldProps {
  value: ResponsibleStaffSummary | null
  onChange?: (staff: ResponsibleStaffSummary | null) => void
  isEditable: boolean
  label?: string
  helperText?: string
}

export function ResponsibleStaffField({
  value,
  onChange,
  isEditable,
  label = "Responsible Staff",
  helperText,
}: ResponsibleStaffFieldProps) {
  const { data: assignableStaff = [], isLoading } = useAssignableOrderStaff(isEditable)

  const currentStaffInOptions = value
    ? assignableStaff.some((staff) => staff.id === value.id)
    : false

  const handleSelectById = useCallback((id: string) => {
    const staff = assignableStaff.find((s) => s.id === id)
    if (!staff) return

    if (value?.id === staff.id) {
      onChange?.(null)
    } else {
      onChange?.({
        id: staff.id,
        name: staff.name,
        avatar: staff.avatar,
        staffCode: staff.staffCode,
        hotkey: staff.hotkey,
      })
    }
  }, [assignableStaff, value, onChange])

  useDynamicHotkeys({
    items: assignableStaff,
    onSelect: handleSelectById,
    enabled: isEditable,
  })

  if (!isEditable) {
    return null
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-foreground">{label}</p>

      {!isLoading && value && !currentStaffInOptions && (
        <div className="p-3 border rounded-2xl border-warning-200 bg-warning-50">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-warning-700">
                Currently assigned to {value.name}
              </p>
              <p className="text-xs text-warning-700/80">
                This staff member is no longer active, so please choose a new responsible person.
              </p>
            </div>
            {value.staffCode && (
              <Chip size="sm" variant="flat" color="warning">
                {value.staffCode}
              </Chip>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-2 py-2">
          <Spinner size="sm" variant="wave" />
          <span className="text-xs text-default-400">Loading staff...</span>
        </div>
      ) : assignableStaff.length === 0 ? (
        <p className="py-1 text-xs text-default-400">No active staff available</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {assignableStaff.map((staff) => {
            const isSelected = value?.id === staff.id
            return (
              <Chip
                key={staff.id}
                variant={isSelected ? "solid" : "flat"}
                color={isSelected ? "primary" : "default"}
                size="md"
                className="cursor-pointer"
                avatar={
                  <Avatar
                    name={staff.name.charAt(0)}
                    src={staff.avatar ?? undefined}
                    size="sm"
                    classNames={isSelected ? { name: "text-white" } : undefined}
                  />
                }
                endContent={staff.hotkey ? <Kbd className="ml-1">{staff.hotkey.toUpperCase()}</Kbd> : undefined}
                onClose={undefined}
                onClick={() => handleSelectById(staff.id)}
              >
                {staff.name}
              </Chip>
            )
          })}
        </div>
      )}

      <p className="text-xs text-default-500">
        {helperText ?? "Optional. Choose who is operationally responsible for service, handoff, and payment follow-up."}
      </p>
    </div>
  )
}
