import type { RangeValue } from '@react-types/shared'
import type { DateValue } from '@internationalized/date'
import type { OrderType, OrderStatus, PaymentStatus } from '@/lib/shared/types'

import { useState, useMemo } from 'react'
import { today, getLocalTimeZone, startOfMonth } from '@internationalized/date'

import { useOrders } from '@/lib/client/queries/order.query'

export type DatePreset = 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'custom'

function dateValueToISO(date: DateValue, endOfDay = false): string {
  const d = new Date(date.year, date.month - 1, date.day)

  if (endOfDay) {
    d.setHours(23, 59, 59, 999)
  } else {
    d.setHours(0, 0, 0, 0)
  }

  return d.toISOString()
}

function getPresetRange(preset: Exclude<DatePreset, 'custom'>): RangeValue<DateValue> {
  const tz = getLocalTimeZone()
  const now = today(tz)

  switch (preset) {
    case 'today':
      return { start: now, end: now }
    case 'yesterday': {
      const yesterday = now.subtract({ days: 1 })
      return { start: yesterday, end: yesterday }
    }
    case 'last7days':
      return { start: now.subtract({ days: 7 }), end: now }
    case 'thisMonth':
      return { start: startOfMonth(now), end: now }
  }
}

export function useHistoryPage() {
  const [datePreset, setDatePreset] = useState<DatePreset>('last7days')
  const [calendarRange, setCalendarRange] = useState<RangeValue<DateValue>>(
    getPresetRange('last7days')
  )

  const [selectedTypes, setSelectedTypes] = useState<Set<OrderType>>(new Set())
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'ALL'>('ALL')
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | 'ALL'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const activeDateRange = useMemo(() => ({
    start: dateValueToISO(calendarRange.start),
    end: dateValueToISO(calendarRange.end, true),
  }), [calendarRange])

  const { data, isLoading } = useOrders({
    startDate: activeDateRange.start,
    endDate: activeDateRange.end,
  })

  const handlePresetChange = (preset: Exclude<DatePreset, 'custom'>) => {
    setDatePreset(preset)
    setCalendarRange(getPresetRange(preset))
  }

  const handleCalendarChange = (range: RangeValue<DateValue>) => {
    setDatePreset('custom')
    setCalendarRange(range)
  }

  const filteredItems = useMemo(() => {
    if (!data?.orders) return []

    return data.orders.filter(order => {
      if (selectedTypes.size > 0 && !selectedTypes.has(order.type)) return false
      if (selectedStatus !== 'ALL' && order.status !== selectedStatus) return false
      if (selectedPaymentStatus !== 'ALL' && order.paymentStatus !== selectedPaymentStatus) return false

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchNumber = order.orderNumber.toLowerCase().includes(query)
        const matchCustomer = order.customerName?.toLowerCase().includes(query)
        return matchNumber || matchCustomer
      }

      return true
    })
  }, [data, selectedTypes, selectedStatus, selectedPaymentStatus, searchQuery])

  return {
    datePreset,
    calendarRange,
    handlePresetChange,
    handleCalendarChange,

    selectedTypes,
    setSelectedTypes,
    selectedStatus,
    setSelectedStatus,
    selectedPaymentStatus,
    setSelectedPaymentStatus,
    searchQuery,
    setSearchQuery,

    filteredItems,
    isLoading,
  }
}
