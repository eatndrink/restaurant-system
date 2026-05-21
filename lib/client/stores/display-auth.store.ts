'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DisplayAuthState {
  displayToken: string | null
  tenantId: string | null
  tenantName: string | null
  isAuthenticated: boolean

  setAuth: (token: string, tenantId: string, tenantName: string) => void
  clearAuth: () => void
}

export const useDisplayAuthStore = create<DisplayAuthState>()(
  persist(
    (set) => ({
      displayToken: null,
      tenantId: null,
      tenantName: null,
      isAuthenticated: false,

      setAuth: (token, tenantId, tenantName) =>
        set({ displayToken: token, tenantId, tenantName, isAuthenticated: true }),

      clearAuth: () =>
        set({ displayToken: null, tenantId: null, tenantName: null, isAuthenticated: false }),
    }),
    {
      name: 'display-auth-storage',
      partialize: (state) => ({
        displayToken: state.displayToken,
        tenantId: state.tenantId,
        tenantName: state.tenantName,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
