import type { AuthUser, TenantSettings } from '@/lib/shared/types'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { authService } from '@/lib/client/services/auth.service'

// Simple tenant info from AuthUser
type SimpleTenant = {
  id: string
  name: string
  slug: string
} | null

interface AuthState {
  // State
  user: AuthUser | null
  isAuthenticated: boolean
  currentTenant: SimpleTenant
  tenantSettings: TenantSettings | null
  socketToken: string | null
  isInitialized: boolean
  isValidating: boolean
  isAssumedTenant: boolean

  // Actions
  initialize: () => Promise<void>
  setAuth: (user: AuthUser, tenantSettings?: TenantSettings | null) => void
  clearAuth: () => void
  logout: () => Promise<void>
  validateAuth: () => Promise<boolean>
  assumeTenant: (tenantId: string) => Promise<void>
  revertTenant: () => Promise<void>

  // Helpers
  hasPermission: (resource: string, action: string) => boolean
  hasRole: (roleName: string) => boolean
  isSuperAdmin: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      currentTenant: null,
      tenantSettings: null,
      socketToken: null,
      isInitialized: false,
      isValidating: false,
      isAssumedTenant: false,

      // Actions
      initialize: async () => {
        try {
          if (typeof window !== 'undefined') {
            await get().validateAuth()
          }
        } catch {
          // Silently handle initialization errors - this is expected on first visit
          console.debug('Auth initialization completed without existing session')
          set({ 
            isAuthenticated: false,
            user: null,
            currentTenant: null
          })
        } finally {
          set({ isInitialized: true })
        }
      },

      validateAuth: async () => {
        if (get().isValidating) return false

        set({ isValidating: true })
        try {
          const response = await authService.getCurrentUser()
          if (response) {
            set({
              user: response.user,
              tenantSettings: response.tenantSettings,
              socketToken: response.socketToken || null,
              isAuthenticated: true,
              currentTenant: response.user.tenant,
              isValidating: false
            })
            return true
          } else {
            get().clearAuth()
            return false
          }
        } catch (error: any) {
          // If it's a 401 error, it means no valid authentication
          // Don't log this as an error since it's expected on first visit
          if (error.response?.status !== 401) {
            console.error('Auth validation error:', error)
          }
          get().clearAuth()
          return false
        } finally {
          set({ isValidating: false })
        }
      },

      setAuth: (user: AuthUser, tenantSettings?: TenantSettings | null) => {
        set({
          user,
          tenantSettings: tenantSettings || null,
          isAuthenticated: true,
          currentTenant: user.tenant,
        })
      },

      clearAuth: () => {
        set({
          user: null,
          isAuthenticated: false,
          currentTenant: null,
          tenantSettings: null,
          socketToken: null,
          isAssumedTenant: false,
        })
      },

      logout: async () => {
        try {
          await authService.logout()
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          get().clearAuth()
        }
      },

      assumeTenant: async (tenantId: string) => {
        const response = await authService.assumeTenant(tenantId)
        set({
          user: response.user,
          tenantSettings: response.tenantSettings,
          isAuthenticated: true,
          currentTenant: response.user.tenant,
          isAssumedTenant: true,
        })
      },

      revertTenant: async () => {
        const response = await authService.revertTenant()
        set({
          user: response.user,
          tenantSettings: null,
          isAuthenticated: true,
          currentTenant: response.user.tenant,
          isAssumedTenant: false,
        })
      },

      // Helpers
      hasPermission: (resource, action) => {
        const { user } = get()
        if (!user) return false

        // Super admins have all permissions
        if (user.roles?.some(role => role.name === 'Super Admin')) {
          return true
        }

        // Check if user has the specific permission
        return user.roles?.some(role =>
          role.permissions?.some(permission =>
            permission.resource === resource && permission.action === action
          )
        ) || false
      },

      hasRole: (roleName) => {
        const { user } = get()
        if (!user) return false
        
        return user.roles?.some(role => role.name === roleName) || false
      },

      isSuperAdmin: () => {
        return get().hasRole('Super Admin')
      },
    }),
    {
      name: 'auth-store',
      // Only persist minimal UI state, not authentication data
      partialize: (state) => ({
        currentTenant: state.currentTenant,
        isAssumedTenant: state.isAssumedTenant,
      }),
    }
  )
)
