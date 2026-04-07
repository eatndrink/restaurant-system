import type { RangeValue } from '@react-types/shared'
import type { DateValue } from '@internationalized/date'
import type { OrderType, OrderStatus, PaymentStatus } from '@/lib/shared/types'
import type { SessionViewMode } from '@/lib/shared/constants/session-view.constants'

import { useState, useMemo, useEffect } from 'react'
import { today, getLocalTimeZone, startOfMonth } from '@internationalized/date'

import { useOrders } from '@/lib/client/queries/order.query'
import { useSessions } from '@/lib/client/queries/session.query'
import { useSessionViewMode } from '@/lib/client/hooks/useSessionViewMode'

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
  const {
    viewMode,
    setViewMode,
    currentSession,
    isCurrentSessionLoading,
    hasOpenSession,
    isHistoryMode,
  } = useSessionViewMode()

  const [selectedTypes, setSelectedTypes] = useState<Set<OrderType>>(new Set())
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'ALL'>('ALL')
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | 'ALL'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const activeDateRange = useMemo(() => ({
    start: dateValueToDateStr(calendarRange.start),
    end: dateValueToDateStr(calendarRange.end),
  }), [calendarRange])
  const isSingleDayRange = activeDateRange.start === activeDateRange.end

  const { data: sessionsForDate = [], isLoading: isSessionsForDateLoading } = useSessions(
    { date: activeDateRange.end },
    isHistoryMode && isSingleDayRange
  )

  useEffect(() => {
    if (!isHistoryMode) {
      setSelectedSessionId(null)
      return
    }

    if (!isSingleDayRange) {
      setSelectedSessionId(null)
      return
    }

    if (isSessionsForDateLoading) {
      return
    }

    if (sessionsForDate.length === 1) {
      setSelectedSessionId((prev) => prev ?? sessionsForDate[0].id)
      return
    }

    if (selectedSessionId && !sessionsForDate.some((session) => session.id === selectedSessionId)) {
      setSelectedSessionId(null)
    }
  }, [isHistoryMode, isSingleDayRange, isSessionsForDateLoading, sessionsForDate, selectedSessionId])

  const handleViewModeChange = (mode: SessionViewMode) => {
    if (mode === 'ACTIVE_SESSION' && !hasOpenSession) {
      return
    }

    setViewMode(mode)
    if (mode === 'HISTORY_DATE') {
      setSelectedSessionId(null)
    }
  }

  const shouldShowSessionPicker = isHistoryMode && isSingleDayRange && sessionsForDate.length > 1

  const orderFilters = useMemo(() => {
    if (isCurrentSessionLoading) {
      return undefined
    }

    if (viewMode === 'ACTIVE_SESSION') {
      if (!currentSession) return undefined
      return {
        sessionId: currentSession.id,
        scope: 'SESSION' as const,
        limit: 10000,
      }
    }

    if (isSingleDayRange && selectedSessionId) {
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
  }, [isCurrentSessionLoading, viewMode, currentSession, isSingleDayRange, selectedSessionId, activeDateRange.start, activeDateRange.end])

  const shouldFetchOrders = !isCurrentSessionLoading && (
    viewMode === 'HISTORY_DATE' || Boolean(currentSession)
  )

  const { data, isLoading, isFetching, refetch } = useOrders(orderFilters, shouldFetchOrders)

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
      return
    }

    setSelectedSessionId(sessionKey)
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
    viewMode,
    handleViewModeChange,
    hasOpenSession,
    isHistoryMode,
    showNoOpenSessionNotice: !isCurrentSessionLoading && !hasOpenSession,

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
    currentSession,
    isSessionLoading: isCurrentSessionLoading,
    isSessionsForDateLoading,

    filteredItems,
    isLoading,
    isFetching,
    refetch,
  }
}
