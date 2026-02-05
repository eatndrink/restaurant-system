import type { UndoState, UndoActions, PendingAction } from '@/lib/shared/types/undo.types'

import { create } from 'zustand'

import { undoManager } from '@/lib/client/services/undo-manager.service'

const initialState: UndoState = {
  pendingActions: new Map(),
  isUndoInProgress: false
}

export const useUndoStore = create<UndoState & UndoActions>((set, get) => {
  undoManager.subscribe((actions) => {
    set({ pendingActions: new Map(actions) })
  })

  return {
    ...initialState,

    addPendingAction: (action: PendingAction) => {
      set((state) => {
        const newMap = new Map(state.pendingActions)
        newMap.set(action.id, action)
        return { pendingActions: newMap }
      })
    },

    removePendingAction: (actionId: string) => {
      set((state) => {
        const newMap = new Map(state.pendingActions)
        newMap.delete(actionId)
        return { pendingActions: newMap }
      })
    },

    setUndoInProgress: (inProgress: boolean) => {
      set({ isUndoInProgress: inProgress })
    },

    clearAllPending: () => {
      undoManager.clearPending()
      set({ pendingActions: new Map() })
    },

    getPendingCount: () => {
      return get().pendingActions.size
    }
  }
})
