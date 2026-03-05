import type { BusinessSessionListQuery } from '@/lib/shared/types'

import { useCallback, useMemo, useState } from 'react'

import { useSessions } from '@/lib/client/queries/session.query'

export type SessionFilterKey = 'AUTO' | 'ALL' | string

interface UseSessionFilterOptions {
  params?: BusinessSessionListQuery
  enabled?: boolean
}

export function useSessionFilter({ params, enabled = true }: UseSessionFilterOptions) {
  const [selectedSessionKey, setSelectedSessionKey] = useState<SessionFilterKey>('AUTO')
  const { data: sessions = [], isLoading: isSessionsLoading } = useSessions(params, enabled)

  const resolvedSessionId = useMemo(() => {
    if (selectedSessionKey === 'AUTO') {
      return sessions.length === 1 ? sessions[0].id : undefined
    }

    return selectedSessionKey === 'ALL' ? undefined : selectedSessionKey
  }, [selectedSessionKey, sessions])

  const sessionOptions = useMemo(
    () => [
      { key: 'ALL', label: 'All Sessions' },
      ...sessions.map((session) => ({
        key: session.id,
        label: `${new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${session.status}`,
      })),
    ],
    [sessions]
  )

  const resetSessionSelection = useCallback(() => {
    setSelectedSessionKey('AUTO')
  }, [])

  return {
    selectedSessionKey,
    setSelectedSessionKey,
    selectedPickerKey: selectedSessionKey === 'AUTO' ? 'ALL' : selectedSessionKey,
    resetSessionSelection,
    sessions,
    isSessionsLoading,
    resolvedSessionId,
    shouldShowSessionPicker: sessions.length > 1,
    sessionOptions,
  }
}
