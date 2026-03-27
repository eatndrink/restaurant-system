import { useSyncExternalStore } from 'react'

import { undoManager } from '@/lib/client/services/undo-manager.service'

export function usePendingAction(actionId: string | undefined): boolean {
  const snapshot = useSyncExternalStore(
    undoManager.subscribeReact,
    undoManager.getSnapshot,
    undoManager.getSnapshot
  )

  if (!actionId) return false
  return snapshot.has(actionId)
}
