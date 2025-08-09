import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Tenant } from '@/lib/shared/types'

interface TenantState {
  // State
  selectedTenant: Tenant | null
  availableTenants: Tenant[]
  
  // Actions
  setSelectedTenant: (tenant: Tenant | null) => void
  setAvailableTenants: (tenants: Tenant[]) => void
  clearTenantSelection: () => void
  
  // Helpers
  getTenantById: (id: string) => Tenant | null
  getTenantBySlug: (slug: string) => Tenant | null
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set, get) => ({
      // Initial State
      selectedTenant: null,
      availableTenants: [],

      // Actions
      setSelectedTenant: (tenant) => {
        set({ selectedTenant: tenant })
      },

      setAvailableTenants: (tenants) => {
        set({ availableTenants: tenants })
      },

      clearTenantSelection: () => {
        set({ selectedTenant: null })
      },

      // Helpers
      getTenantById: (id) => {
        const { availableTenants } = get()
        return availableTenants.find(tenant => tenant.id === id) || null
      },

      getTenantBySlug: (slug) => {
        const { availableTenants } = get()
        return availableTenants.find(tenant => tenant.slug === slug) || null
      },
    }),
    {
      name: 'tenant-store',
      partialize: (state) => ({
        selectedTenant: state.selectedTenant,
      }),
    }
  )
)
