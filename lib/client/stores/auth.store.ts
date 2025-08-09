import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser, Tenant } from '@/lib/shared/types'

interface AuthState {
  // State
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  currentTenant: Tenant | null
  isInitialized: boolean
  
  // Actions
  initialize: () => void
  setAuth: (user: AuthUser, token: string) => void
  setCurrentTenant: (tenant: Tenant | null) => void
  updateUser: (user: Partial<AuthUser>) => void
  clearAuth: () => void
  logout: () => void
  
  // Helpers
  hasPermission: (resource: string, action: string) => boolean
  hasRole: (roleName: string) => boolean
  isSuperAdmin: () => boolean
  isGlobalUser: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      token: null,
      isAuthenticated: false,
      currentTenant: null,
      isInitialized: false,

      // Actions
      initialize: () => {
        // Check for stored auth data on app initialization
        try {
          const storedToken = localStorage.getItem('authToken')
          const storedUser = localStorage.getItem('currentUser')
          const storedTenant = localStorage.getItem('selectedTenant')
          
          if (storedToken && storedUser) {
            const user = JSON.parse(storedUser)
            const tenant = storedTenant ? JSON.parse(storedTenant) : null
            
            set({
              user,
              token: storedToken,
              isAuthenticated: true,
              currentTenant: tenant || user.tenant,
              isInitialized: true
            })
          } else {
            set({ isInitialized: true })
          }
        } catch (error) {
          console.error('Failed to initialize auth state:', error)
          set({ isInitialized: true })
        }
      },

      setAuth: (user, token) => {
        // Store in localStorage
        localStorage.setItem('authToken', token)
        localStorage.setItem('currentUser', JSON.stringify(user))
        
        set({
          user,
          token,
          isAuthenticated: true,
          currentTenant: user.tenant,
        })
      },

      setCurrentTenant: (tenant) => {
        if (tenant) {
          localStorage.setItem('selectedTenant', JSON.stringify(tenant))
        } else {
          localStorage.removeItem('selectedTenant')
        }
        set({ currentTenant: tenant })
      },

      updateUser: (updates) => {
        const { user } = get()
        if (user) {
          set({ user: { ...user, ...updates } })
        }
      },

      clearAuth: () => {
        // Clear localStorage
        localStorage.removeItem('authToken')
        localStorage.removeItem('currentUser')
        localStorage.removeItem('selectedTenant')
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          currentTenant: null,
        })
      },

      logout: () => {
        // Use the clearAuth method for logout
        get().clearAuth()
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

      isGlobalUser: () => {
        const { user } = get()
        return user?.tenantId === null
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        currentTenant: state.currentTenant,
      }),
    }
  )
)
