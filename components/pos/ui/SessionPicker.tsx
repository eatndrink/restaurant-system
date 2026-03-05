"use client"

import { Select, SelectItem } from '@heroui/select'

interface SessionOption {
  key: string
  label: string
}

interface SessionPickerProps {
  ariaLabel: string
  selectedKey: string
  options: SessionOption[]
  onChange: (key: string) => void
  className?: string
}

export function SessionPicker({ ariaLabel, selectedKey, options, onChange, className = 'w-48' }: SessionPickerProps) {
  return (
    <Select
      aria-label={ariaLabel}
      size="sm"
      radius="lg"
      variant="flat"
      className={className}
      selectedKeys={[selectedKey]}
      onSelectionChange={(keys) => {
        const firstKey = Array.from(keys === 'all' ? new Set(['ALL']) : keys)[0]
        if (typeof firstKey === 'string') {
          onChange(firstKey)
        }
      }}
    >
      {options.map((option) => (
        <SelectItem key={option.key}>{option.label}</SelectItem>
      ))}
    </Select>
  )
}
