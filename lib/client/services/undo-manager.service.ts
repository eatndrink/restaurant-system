import type { UndoActionConfig, PendingAction } from '@/lib/shared/types/undo.types'

import { logger } from '@/lib/shared/utils/logger'

const DEFAULT_UNDO_DELAY = 5000
const MAX_PENDING_ACTIONS = 20

function createUndoManager() {
  let pendingActions = new Map<string, PendingAction>()
  let listeners = new Set<(actions: Map<string, PendingAction>) => void>()

  const notifyListeners = () => {
    listeners.forEach((listener) => {
      listener(new Map(pendingActions))
    })
  }

  const scheduleAction = <TData = any, TPrevData = any>(
    config: UndoActionConfig<TData, TPrevData>
  ): string => {
    const actionId = config.id
    const delay = config.delay ?? DEFAULT_UNDO_DELAY

    if (pendingActions.has(actionId)) {
      logger.warn('Action already scheduled, cancelling previous', actionId)
      cancelAction(actionId)
    }

    if (pendingActions.size >= MAX_PENDING_ACTIONS) {
      logger.warn('Max pending actions reached, clearing oldest')
      const oldestKey = pendingActions.keys().next().value
      if (oldestKey) {
        cancelAction(oldestKey)
      }
    }

    config.optimisticUpdate()

    const timerId = setTimeout(() => {
      commit(actionId)
    }, delay)

    const pendingAction: PendingAction<TData, TPrevData> = {
      id: actionId,
      timerId,
      config,
      expiresAt: new Date(Date.now() + delay)
    }

    pendingActions.set(actionId, pendingAction)
    notifyListeners()

    logger.debug('Action scheduled', {
      actionId,
      delay,
      expiresAt: pendingAction.expiresAt
    })

    return actionId
  }

  const undo = (actionId: string): void => {
    const pendingAction = pendingActions.get(actionId)

    if (!pendingAction) {
      logger.warn('Cannot undo: action not found', actionId)
      return
    }

    clearTimeout(pendingAction.timerId)

    pendingAction.config.rollback()

    pendingActions.delete(actionId)
    notifyListeners()

    logger.info('Action undone', actionId)
  }

  const commit = async (actionId: string): Promise<void> => {
    const pendingAction = pendingActions.get(actionId)

    if (!pendingAction) {
      logger.warn('Cannot commit: action not found', actionId)
      return
    }

    clearTimeout(pendingAction.timerId)
    pendingActions.delete(actionId)
    notifyListeners()

    try {
      logger.debug('Committing action', actionId)
      const result = await pendingAction.config.commit()

      if (pendingAction.config.onCommitSuccess) {
        pendingAction.config.onCommitSuccess(result)
      }

      logger.info('Action committed successfully', actionId)
    } catch (error) {
      logger.error('Action commit failed', { actionId, error })

      pendingAction.config.rollback()

      if (pendingAction.config.onCommitError) {
        pendingAction.config.onCommitError(error as Error)
      }
    }
  }

  const cancelAction = (actionId: string): void => {
    const pendingAction = pendingActions.get(actionId)

    if (pendingAction) {
      clearTimeout(pendingAction.timerId)
      pendingActions.delete(actionId)
      notifyListeners()

      logger.debug('Action cancelled', actionId)
    }
  }

  const clearPending = (): void => {
    pendingActions.forEach((action) => {
      clearTimeout(action.timerId)
    })

    pendingActions.clear()
    notifyListeners()

    logger.debug('All pending actions cleared')
  }

  const getPendingActions = (): PendingAction[] => {
    return Array.from(pendingActions.values())
  }

  const getPendingCount = (): number => {
    return pendingActions.size
  }

  const hasPendingAction = (actionId: string): boolean => {
    return pendingActions.has(actionId)
  }

  const subscribe = (listener: (actions: Map<string, PendingAction>) => void): (() => void) => {
    listeners.add(listener)

    return () => {
      listeners.delete(listener)
    }
  }

  return {
    scheduleAction,
    undo,
    commit,
    cancelAction,
    clearPending,
    getPendingActions,
    getPendingCount,
    hasPendingAction,
    subscribe
  }
}

export const undoManager = createUndoManager()
