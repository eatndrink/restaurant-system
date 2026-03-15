"use client"

import { useFinancialVisibilityStore } from "@/lib/client/stores/financial-visibility.store"

export function useFinancialVisibility() {
  const hasHydrated = useFinancialVisibilityStore((state) => state.hasHydrated)
  const isAmountVisible = useFinancialVisibilityStore((state) => state.isAmountVisible)
  const toggleAmountVisibility = useFinancialVisibilityStore((state) => state.toggleAmountVisibility)

  return {
    isAmountVisible: hasHydrated ? isAmountVisible : false,
    toggleAmountVisibility,
  }
}
