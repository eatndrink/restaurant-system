import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SoundPreferencesState {
  enabled: boolean
  orderCreated: boolean
  orderStatusChanged: boolean
}

interface SoundPreferencesActions {
  setEnabled: (enabled: boolean) => void
  setOrderCreated: (orderCreated: boolean) => void
  setOrderStatusChanged: (orderStatusChanged: boolean) => void
  toggleEnabled: () => void
}

export const useSoundPreferences = create<SoundPreferencesState & SoundPreferencesActions>()(
  persist(
    (set) => ({
      enabled: true,
      orderCreated: true,
      orderStatusChanged: true,

      setEnabled: (enabled) => set({ enabled }),
      setOrderCreated: (orderCreated) => set({ orderCreated }),
      setOrderStatusChanged: (orderStatusChanged) => set({ orderStatusChanged }),
      toggleEnabled: () => set((s) => ({ enabled: !s.enabled })),
    }),
    {
      name: 'sound-preferences',
    }
  )
)
