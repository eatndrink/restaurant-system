import type { RangeValue } from '@react-types/shared'
import type { DateValue } from '@internationalized/date'
import type { OrderType, OrderStatus, PaymentStatus } from '@/lib/shared/types'

import { useState, useMemo, useEffect } from 'react'
import { today, getLocalTimeZone, startOfMonth } from '@internationalized/date'

import { useOrders } from '@/lib/client/queries/order.query'
import { useCurrentSession, useSessions } from '@/lib/client/queries/session.query'

export type DatePreset = 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'custom'

function dateValueToDateStr(date: DateValue): string {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`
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
  const [datePreset, setDatePreset] = useState<DatePreset>('today')
  const [calendarRange, setCalendarRange] = useState<RangeValue<DateValue>>(
    getPresetRange('today')
  )
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [useDateAggregate, setUseDateAggregate] = useState(false)
  const [isScopeInitialized, setIsScopeInitialized] = useState(false)

  const [selectedTypes, setSelectedTypes] = useState<Set<OrderType>>(new Set())
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'ALL'>('ALL')
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | 'ALL'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const { data: currentSession, isLoading: isSessionLoading } = useCurrentSession()

  const activeDateRange = useMemo(() => ({
    start: dateValueToDateStr(calendarRange.start),
    end: dateValueToDateStr(calendarRange.end),
  }), [calendarRange])
  const isSingleDayRange = activeDateRange.start === activeDateRange.end

  const { data: sessionsForDate = [], isLoading: isSessionsForDateLoading } = useSessions(
    { date: activeDateRange.end },
    isScopeInitialized && isSingleDayRange
  )

  useEffect(() => {
    if (isScopeInitialized || isSessionLoading) return

    if (currentSession) {
      setSelectedSessionId(currentSession.id)
      setUseDateAggregate(false)
    } else {
      setSelectedSessionId(null)
      setUseDateAggregate(true)
    }
    setIsScopeInitialized(true)
  }, [currentSession, isScopeInitialized, isSessionLoading])

  useEffect(() => {
    if (!isScopeInitialized) return

    if (!isSingleDayRange) {
      setSelectedSessionId(null)
      setUseDateAggregate(true)
      return
    }

    if (isSessionsForDateLoading) {
      return
    }

    if (sessionsForDate.length === 1) {
      setSelectedSessionId(sessionsForDate[0].id)
      setUseDateAggregate(false)
      return
    }

    if (
      sessionsForDate.length > 1 &&
      selectedSessionId &&
      sessionsForDate.some((session) => session.id === selectedSessionId)
    ) {
      setUseDateAggregate(false)
      return
    }

    setSelectedSessionId(null)
    setUseDateAggregate(true)
  }, [isScopeInitialized, isSingleDayRange, sessionsForDate, selectedSessionId, isSessionsForDateLoading])

  const shouldShowSessionPicker = isSingleDayRange && sessionsForDate.length > 1

  const orderFilters = useMemo(() => {
    if (!isScopeInitialized) {
      return undefined
    }

    if (isSingleDayRange && !useDateAggregate && selectedSessionId) {
      return {
        sessionId: selectedSessionId,
        scope: 'SESSION' as const,
        limit: 10000,
      }
    }

    return {
      startDate: activeDateRange.start,
      endDate: activeDateRange.end,
      scope: 'DATE_AGGREGATE' as const,
      limit: 10000,
    }
  }, [isScopeInitialized, isSingleDayRange, useDateAggregate, selectedSessionId, activeDateRange.start, activeDateRange.end])

  const { data, isLoading } = useOrders(orderFilters, isScopeInitialized)

  const handlePresetChange = (preset: Exclude<DatePreset, 'custom'>) => {
    setDatePreset(preset)
    setCalendarRange(getPresetRange(preset))
  }

  const handleCalendarChange = (range: RangeValue<DateValue>) => {
    setDatePreset('custom')
    setCalendarRange(range)
  }

  const selectedSessionKey = selectedSessionId ?? 'ALL'

  const handleSessionChange = (sessionKey: string) => {
    if (sessionKey === 'ALL') {
      setSelectedSessionId(null)
      setUseDateAggregate(true)
      return
    }

    setSelectedSessionId(sessionKey)
    setUseDateAggregate(false)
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

    selectedSessionKey,
    handleSessionChange,
    shouldShowSessionPicker,
    sessionsForDate,
    isDateAggregateMode: useDateAggregate,
    currentSession,
    isSessionLoading,
    isSessionsForDateLoading,

    filteredItems,
    isLoading,
  }
}
