'use client'

import type { RangeValue } from '@react-types/shared'
import type { DateValue } from '@internationalized/date'
import type { AnalyticsPeriod } from '@/lib/shared/types'

import { Button } from '@heroui/button'
import { DateRangePicker } from '@heroui/date-picker'
import { today, getLocalTimeZone, startOfWeek, startOfMonth, startOfYear } from '@internationalized/date'

const PERIOD_OPTIONS: { key: Exclude<AnalyticsPeriod, 'custom'>; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'this_week', label: 'This Week' },
    { key: 'this_month', label: 'This Month' },
    { key: 'this_year', label: 'This Year' },
]

function getPresetRange(preset: Exclude<AnalyticsPeriod, 'custom'>): RangeValue<DateValue> {
    const now = today(getLocalTimeZone())
    switch (preset) {
        case 'today':
            return { start: now, end: now }
        case 'this_week':
            return { start: startOfWeek(now, 'en-US'), end: now }
        case 'this_month':
            return { start: startOfMonth(now), end: now }
        case 'this_year':
            return { start: startOfYear(now), end: now }
    }
}

interface AnalyticsDateFilterProps {
    period: AnalyticsPeriod
    dateRange: RangeValue<DateValue>
    onPeriodChange: (period: AnalyticsPeriod) => void
    onDateRangeChange: (range: RangeValue<DateValue>) => void
}

export function AnalyticsDateFilter({
    period,
    dateRange,
    onPeriodChange,
    onDateRangeChange,
}: AnalyticsDateFilterProps) {
    const handlePresetPress = (preset: Exclude<AnalyticsPeriod, 'custom'>) => {
        onPeriodChange(preset)
        onDateRangeChange(getPresetRange(preset))
    }

    return (
        <div className="flex flex-wrap items-end gap-3">
            <div className="flex gap-1.5">
                {PERIOD_OPTIONS.map((option) => (
                    <Button
                        key={option.key}
                        size="sm"
                        radius="lg"
                        variant={period === option.key ? 'solid' : 'flat'}
                        color={period === option.key ? 'primary' : 'default'}
                        onPress={() => handlePresetPress(option.key)}
                    >
                        {option.label}
                    </Button>
                ))}
            </div>

            <DateRangePicker
                aria-label="Custom date range"
                size="sm"
                radius="lg"
                variant="flat"
                visibleMonths={1}
                maxValue={today(getLocalTimeZone())}
                value={dateRange}
                onChange={(range) => {
                    if (range) {
                        onPeriodChange('custom')
                        onDateRangeChange(range)
                    }
                }}
                className="w-60"
            />
        </div>
    )
}

export { getPresetRange }
