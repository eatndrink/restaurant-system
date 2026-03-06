import type { SessionViewMode } from '@/lib/shared/constants/session-view.constants'

import { useEffect, useState } from 'react'

import { useCurrentSession } from '@/lib/client/queries/session.query'

export function useSessionViewMode() {
  const { data: currentSession, isLoading: isCurrentSessionLoading } = useCurrentSession()
  const [viewMode, setViewMode] = useState<SessionViewMode>('HISTORY_DATE')

  useEffect(() => {
    if (isCurrentSessionLoading) {
      return
    }

    setViewMode(currentSession ? 'ACTIVE_SESSION' : 'HISTORY_DATE')
  }, [isCurrentSessionLoading, currentSession?.id])

  return {
    viewMode,
    setViewMode,
    currentSession,
    isCurrentSessionLoading,
    hasOpenSession: Boolean(currentSession),
    isHistoryMode: viewMode === 'HISTORY_DATE',
  }
}
