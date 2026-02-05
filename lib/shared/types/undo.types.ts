export interface UndoActionConfig<TData = any, TPrevData = any> {
  id: string
  optimisticUpdate: () => void
  rollback: () => void
  commit: () => Promise<TData>
  onCommitSuccess?: (data: TData) => void
  onCommitError?: (error: Error) => void
  delay?: number
  metadata?: {
    entityType: string
    entityId: string
    action: string
  }
}

export interface PendingAction<TData = any, TPrevData = any> {
  id: string
  timerId: NodeJS.Timeout
  config: UndoActionConfig<TData, TPrevData>
  expiresAt: Date
}

export interface UndoState {
  pendingActions: Map<string, PendingAction>
  isUndoInProgress: boolean
}

export interface UndoActions {
  addPendingAction: (action: PendingAction) => void
  removePendingAction: (actionId: string) => void
  setUndoInProgress: (inProgress: boolean) => void
  clearAllPending: () => void
  getPendingCount: () => number
}
