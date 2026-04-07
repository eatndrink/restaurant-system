import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UnseenChange {
  action: string
  actorName: string
  timestamp: string
}

interface OrderActivityState {
  unseenChanges: Record<string, UnseenChange>
  markChanged: (orderId: string, action: string, actorName: string) => void
  markSeen: (orderId: string) => void
  clearAll: () => void
  hasUnseenChanges: (orderId: string) => boolean
  getUnseenChange: (orderId: string) => UnseenChange | undefined
}

export const useOrderActivityStore = create<OrderActivityState>()(
  persist(
    (set, get) => ({
      unseenChanges: {},

      markChanged: (orderId, action, actorName) => {
        set((state) => ({
          unseenChanges: {
            ...state.unseenChanges,
            [orderId]: {
              action,
              actorName,
              timestamp: new Date().toISOString(),
            },
          },
        }))
      },

      markSeen: (orderId) => {
        set((state) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [orderId]: _removed, ...rest } = state.unseenChanges
          return { unseenChanges: rest }
        })
      },

      clearAll: () => {
        set({ unseenChanges: {} })
      },

      hasUnseenChanges: (orderId) => {
        return orderId in get().unseenChanges
      },

      getUnseenChange: (orderId) => {
        return get().unseenChanges[orderId]
      },
    }),
    {
      name: 'order-activity',
    }
  )
)
