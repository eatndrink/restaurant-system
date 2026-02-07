"use client"

import type { RangeValue } from "@react-types/shared"
import type { DateValue } from "@internationalized/date"
import type { DatePreset } from "@/lib/client/hooks/history/useHistoryPage"

import { Button } from "@heroui/button"
import { ButtonGroup } from "@heroui/button"
import { DateRangePicker } from "@heroui/date-picker"

import { DATE_PRESETS } from "@/lib/shared/constants/history.constants"

interface HistoryDateRangeProps {
  datePreset: DatePreset
  calendarRange: RangeValue<DateValue>
  onPresetChange: (preset: Exclude<DatePreset, "custom">) => void
  onCalendarChange: (range: RangeValue<DateValue>) => void
}

export function HistoryDateRange({
  datePreset,
  calendarRange,
  onPresetChange,
  onCalendarChange,
}: HistoryDateRangeProps) {
  return (
    <DateRangePicker
      aria-label="Date range"
      size="sm"
      radius="lg"
      variant="bordered"
      visibleMonths={1}
      value={calendarRange}
      onChange={(range) => {
        if (range) onCalendarChange(range)
      }}
      CalendarTopContent={
        <ButtonGroup size="sm" variant="flat" className="w-full px-3 pt-2" radius="lg">
          {DATE_PRESETS.map(preset => (
            <Button
              key={preset.key}
              color={datePreset === preset.key ? "primary" : "default"}
              variant={datePreset === preset.key ? "flat" : "light"}
              className="flex-1"
              onPress={() => onPresetChange(preset.key as Exclude<DatePreset, "custom">)}
            >
              {preset.label}
            </Button>
          ))}
        </ButtonGroup>
      }
      classNames={{
        base: "min-w-[240px]",
      }}
    />
  )
}
