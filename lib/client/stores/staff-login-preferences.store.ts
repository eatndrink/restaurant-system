import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

interface StaffLoginPreferencesState {
  rememberedOutletCode: string | null
  hasRememberedOutlet: boolean
  hasHydrated: boolean
  setRememberedOutlet: (outletCode: string) => void
  clearRememberedOutlet: () => void
  setHasHydrated: (hasHydrated: boolean) => void
}

export const useStaffLoginPreferencesStore = create<StaffLoginPreferencesState>()(
  persist(
    (set) => ({
      rememberedOutletCode: null,
      hasRememberedOutlet: false,
      hasHydrated: false,

      setRememberedOutlet: (outletCode: string) => {
        const normalizedOutletCode = normalizeAuthCode(outletCode)

        set({
          rememberedOutletCode: normalizedOutletCode,
          hasRememberedOutlet: true,
        })
      },

      clearRememberedOutlet: () => {
        set({
          rememberedOutletCode: null,
          hasRememberedOutlet: false,
        })
      },

      setHasHydrated: (hasHydrated: boolean) => {
        set({ hasHydrated })
      },
    }),
    {
      name: 'staff-login-preferences',
      partialize: (state) => ({
        rememberedOutletCode: state.rememberedOutletCode,
        hasRememberedOutlet: state.hasRememberedOutlet,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
