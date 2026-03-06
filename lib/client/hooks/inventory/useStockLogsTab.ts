import type { InventoryLogType } from '@/lib/shared/types'
import type { StockLogsView } from '@/lib/shared/constants/stock-logs.constants'
import type { SessionViewMode } from '@/lib/shared/constants/session-view.constants'

import { useState, useMemo } from 'react'

import { useInventoryLogs, useDailyInventoryReport } from '@/lib/client/queries/inventory-log.query'
import { useSessionFilter } from '@/lib/client/hooks/useSessionFilter'
import { useSessionViewMode } from '@/lib/client/hooks/useSessionViewMode'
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
    viewMode,
    setViewMode,
    currentSession,
    isCurrentSessionLoading,
    hasOpenSession,
    isHistoryMode,
  } = useSessionViewMode()

  const {
    selectedSessionKey,
    setSelectedSessionKey,
    selectedPickerKey,
    resetSessionSelection,
    sessions,
    resolvedSessionId,
    shouldShowSessionPicker,
    sessionOptions,
  } = useSessionFilter({ params: { date: selectedDate }, enabled: isHistoryMode })

  const setSelectedDate = (date: string) => {
    if (!isHistoryMode) return
    setSelectedDateState(date)
    resetSessionSelection()
  }

  const setLogsViewMode = (mode: SessionViewMode) => {
    if (mode === 'ACTIVE_SESSION' && !hasOpenSession) {
      return
    }

    setViewMode(mode)

    if (mode === 'HISTORY_DATE') {
      resetSessionSelection()
    }
  }

  const resolvedQuerySessionId = isHistoryMode ? resolvedSessionId : currentSession?.id
  const shouldFetchLogs = !isCurrentSessionLoading && (
    isHistoryMode || Boolean(currentSession)
  )

  const logsQuery = useInventoryLogs(
    resolvedQuerySessionId
      ? {
          type: selectedType !== 'ALL' ? selectedType : undefined,
          sessionId: resolvedQuerySessionId,
        }
      : {
          date: selectedDate,
          type: selectedType !== 'ALL' ? selectedType : undefined,
        },
    activeView === 'logs' && shouldFetchLogs
  )

  const reportQuery = useDailyInventoryReport(
    resolvedQuerySessionId ? { sessionId: resolvedQuerySessionId } : { date: selectedDate },
    activeView === 'report' && shouldFetchLogs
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
    viewMode,
    setViewMode: setLogsViewMode,
    hasOpenSession,
    isHistoryMode,
    isCurrentSessionLoading,
    showNoOpenSessionNotice: !isCurrentSessionLoading && !hasOpenSession,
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
