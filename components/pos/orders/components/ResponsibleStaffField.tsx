"use client"

import type { ResponsibleStaffSummary } from "@/lib/shared/types/order.types"

import { Autocomplete, AutocompleteItem } from "@heroui/autocomplete"
import { Avatar } from "@heroui/avatar"
import { Chip } from "@heroui/chip"

import { useAssignableOrderStaff } from "@/lib/client/queries/order.query"

interface ResponsibleStaffFieldProps {
  value: ResponsibleStaffSummary | null
  onChange?: (staff: ResponsibleStaffSummary | null) => void
  isEditable: boolean
  label?: string
  helperText?: string
  placeholder?: string
  portalContainer?: HTMLElement | null
}

export function ResponsibleStaffField({
  value,
  onChange,
  isEditable,
  label = "Responsible Staff",
  helperText,
  placeholder = "Search active staff...",
  portalContainer
}: ResponsibleStaffFieldProps) {
  const { data: assignableStaff = [], isLoading } = useAssignableOrderStaff(isEditable)

  const currentStaffInOptions = value
    ? assignableStaff.some((staff) => staff.id === value.id)
    : false

  if (!isEditable) {
    return null
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-foreground">{label}</p>

      {!isLoading && value && !currentStaffInOptions && (
        <div className="rounded-2xl border border-warning-200 bg-warning-50 p-3">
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

      <Autocomplete
        placeholder={placeholder}
        selectedKey={currentStaffInOptions ? value?.id ?? null : null}
        onSelectionChange={(key) => {
          const selectedStaff = assignableStaff.find((staff) => staff.id === key)
          onChange?.(selectedStaff ? {
            id: selectedStaff.id,
            name: selectedStaff.name,
            avatar: selectedStaff.avatar,
            staffCode: selectedStaff.staffCode
          } : null)
        }}
        isLoading={isLoading}
        isDisabled={isLoading || assignableStaff.length === 0}
        radius="lg"
        classNames={{
          base: "w-full"
        }}
        {...(portalContainer && { popoverProps: { portalContainer } })}
      >
        {assignableStaff.map((staff) => (
          <AutocompleteItem
            key={staff.id}
            textValue={[
              staff.name,
              staff.staffCode ?? '',
              staff.roles.map((role) => role.name).join(' ')
            ].join(' ')}
          >
            <div className="flex items-center gap-3">
              <Avatar
                name={staff.name}
                src={staff.avatar ?? undefined}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{staff.name}</span>
                  {staff.staffCode && (
                    <span className="text-xs text-default-400">{staff.staffCode}</span>
                  )}
                </div>
                {staff.roles.length > 0 && (
                  <p className="truncate text-xs text-default-500">
                    {staff.roles.map((role) => role.name).join(', ')}
                  </p>
                )}
              </div>
            </div>
          </AutocompleteItem>
        ))}
      </Autocomplete>

      <p className="text-xs text-default-500">
        {helperText ?? "Optional. Choose who is operationally responsible for service, handoff, and payment follow-up."}
      </p>
    </div>
  )
}
