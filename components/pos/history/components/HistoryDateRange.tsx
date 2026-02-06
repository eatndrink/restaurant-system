"use client"

import { Button } from "@heroui/button"
import { DateRangePicker } from "@heroui/date-picker"

import { DATE_PRESETS } from "@/lib/shared/constants/history.constants"

type DatePreset = 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'custom'

interface HistoryDateRangeProps {
  datePreset: DatePreset
  onPresetChange: (preset: DatePreset) => void
  onCustomRangeChange: (range: { start: string; end: string }) => void
}

export function HistoryDateRange({
  datePreset,
  onPresetChange,
  onCustomRangeChange,
}: HistoryDateRangeProps) {
  const handleDateRangeChange = (range: any) => {
    if (range?.start && range?.end) {
      const start = new Date(range.start.year, range.start.month - 1, range.start.day)
      start.setHours(0, 0, 0, 0)
      const end = new Date(range.end.year, range.end.month - 1, range.end.day)
      end.setHours(23, 59, 59, 999)

      onCustomRangeChange({
        start: start.toISOString(),
        end: end.toISOString(),
      })
      onPresetChange('custom')
    }
  }

  return (
    <div className="flex gap-3 items-center flex-wrap">
      {DATE_PRESETS.map(preset => (
        <Button
          key={preset.key}
          variant={datePreset === preset.key ? "flat" : "bordered"}
          color={datePreset === preset.key ? "primary" : "default"}
          onPress={() => onPresetChange(preset.key as DatePreset)}
          size="sm"
          radius="lg"
        >
          {preset.label}
        </Button>
      ))}

      <DateRangePicker
        aria-label="Custom date range"
        size="sm"
        radius="lg"
        variant="bordered"
        visibleMonths={1}
        onChange={handleDateRangeChange}
        classNames={{
          base: "max-w-xs",
        }}
      />
    </div>
  )
}
