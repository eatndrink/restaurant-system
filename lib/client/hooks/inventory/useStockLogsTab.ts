import type { InventoryLogType } from '@/lib/shared/types'
import type { StockLogsView } from '@/lib/shared/constants/stock-logs.constants'

import { useState, useMemo } from 'react'

import { useInventoryLogs, useDailyInventoryReport } from '@/lib/client/queries/inventory-log.query'
import { useSessionFilter } from '@/lib/client/hooks/useSessionFilter'
import { useAuthStore } from '@/lib/client/stores/auth.store'

function getTodayDate(timezone?: string): string {
  return new Intl.DateTimeFormat('en-CA', timezone ? { timeZone: timezone } : undefined).format(new Date())
}

export function useStockLogsTab() {
  const tenantTimezone = useAuthStore(state => state.tenantSettings?.timezone)
  const [activeView, setActiveView] = useState<StockLogsView>('logs')
  const [selectedType, setSelectedType] = useState<InventoryLogType | 'ALL'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDate, setSelectedDateState] = useState(() => getTodayDate(tenantTimezone || undefined))
  const {
    selectedSessionKey,
    setSelectedSessionKey,
    selectedPickerKey,
    resetSessionSelection,
    sessions,
    resolvedSessionId,
    shouldShowSessionPicker,
    sessionOptions,
  } = useSessionFilter({ params: { date: selectedDate } })

  const setSelectedDate = (date: string) => {
    setSelectedDateState(date)
    resetSessionSelection()
  }

  const logsQuery = useInventoryLogs(
    {
      date: selectedDate,
      type: selectedType !== 'ALL' ? selectedType : undefined,
      sessionId: resolvedSessionId,
    },
    activeView === 'logs'
  )

  const reportQuery = useDailyInventoryReport(
    resolvedSessionId ? { sessionId: resolvedSessionId } : { date: selectedDate },
    activeView === 'report'
  )

  const filteredLogs = useMemo(() => {
    if (!logsQuery.data?.logs) return []
    if (!searchQuery) return logsQuery.data.logs

    const query = searchQuery.toLowerCase()
    return logsQuery.data.logs.filter(log =>
      log.ingredientName.toLowerCase().includes(query) ||
      log.performedBy.name.toLowerCase().includes(query) ||
      log.notes?.toLowerCase().includes(query)
    )
  }, [logsQuery.data, searchQuery])

  const filteredReportItems = useMemo(() => {
    if (!reportQuery.data?.items) return []
    if (!searchQuery) return reportQuery.data.items

    const query = searchQuery.toLowerCase()
    return reportQuery.data.items.filter(item =>
      item.ingredientName.toLowerCase().includes(query)
    )
  }, [reportQuery.data, searchQuery])

  return {
    activeView,
    setActiveView,
    selectedType,
    setSelectedType,
    searchQuery,
    setSearchQuery,
    selectedSessionKey,
    setSelectedSessionKey,
    selectedPickerKey,
    shouldShowSessionPicker,
    sessionOptions,
    sessions,

    logs: filteredLogs,
    logsTotal: logsQuery.data?.total ?? 0,
    isLoadingLogs: logsQuery.isLoading,

    reportItems: filteredReportItems,
    report: reportQuery.data,
    isLoadingReport: reportQuery.isLoading,

    selectedDate,
    setSelectedDate,
  }
}
