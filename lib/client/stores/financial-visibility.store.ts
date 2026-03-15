import { create } from "zustand"
import { persist } from "zustand/middleware"

interface FinancialVisibilityState {
  hasHydrated: boolean
  isAmountVisible: boolean
  toggleAmountVisibility: () => void
  setHasHydrated: (hasHydrated: boolean) => void
}

export const useFinancialVisibilityStore = create<FinancialVisibilityState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      isAmountVisible: false,

      toggleAmountVisibility: () => {
        set((state) => ({ isAmountVisible: !state.isAmountVisible }))
      },

      setHasHydrated: (hasHydrated: boolean) => {
        set({ hasHydrated })
      },
    }),
    {
      name: "financial-visibility",
      partialize: (state) => ({
        isAmountVisible: state.isAmountVisible,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
