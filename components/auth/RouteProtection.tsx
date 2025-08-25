'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import type { PermissionString } from '@/lib/shared/types/permissions'
import { ROUTES } from '@/lib/shared/constants/routes'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/lib/client/stores'

interface RouteProtectionProps {
  children: React.ReactNode

  // Permission requirements
  requireAuth?: boolean
  permissions?: PermissionString[]
  requireAll?: boolean

  // Role requirements
  requireSuperAdmin?: boolean
  requireAdmin?: boolean
  roles?: string[]

  // Redirect options
  redirectTo?: string
  fallback?: React.ReactNode
}

/**
 * RouteProtection - Protect routes based on permissions and roles
 * 
 * Usage:
 * <RouteProtection requireAdmin>
 *   <AdminDashboard />
 * </RouteProtection>
 * 
 * <RouteProtection permissions={['users.read']} redirectTo="/dashboard">
 *   <UserManagement />
 * </RouteProtection>
 */
export function RouteProtection({
  children,
  requireAuth = true,
  permissions,
  requireAll = false,
  requireSuperAdmin = false,
  requireAdmin = false,
  roles,
  redirectTo = ROUTES.AUTH.LOGIN,
  fallback = <div>Loading...</div>,
}: RouteProtectionProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isSuperAdmin,
    canAccessAdmin,
  } = usePermissions()

  useEffect(() => {
    // Check authentication
    if (requireAuth && !isAuthenticated) {
      router.push(redirectTo)
      return
    }

    // Check super admin requirement
    if (requireSuperAdmin && !isSuperAdmin()) {
      router.push(ROUTES.POS.DASHBOARD)
      return
    }

    // Check admin requirement
    if (requireAdmin && !canAccessAdmin()) {
      router.push(ROUTES.POS.DASHBOARD)
      return
    }

    // Check role requirements
    if (roles && roles.length > 0) {
      const hasAccess = requireAll
        ? roles.every(role => hasRole(role))
        : roles.some(role => hasRole(role))

      if (!hasAccess) {
        router.push(ROUTES.POS.DASHBOARD)
        return
      }
    }

    // Check permission requirements
    if (permissions && permissions.length > 0) {
      const hasAccess = requireAll
        ? hasAllPermissions(permissions)
        : hasAnyPermission(permissions)

      if (!hasAccess) {
        router.push(ROUTES.POS.DASHBOARD)
        return
      }
    }
  }, [
    isAuthenticated,
    requireAuth,
    requireSuperAdmin,
    requireAdmin,
    permissions,
    roles,
    requireAll,
    redirectTo,
    router,
    isSuperAdmin,
    canAccessAdmin,
    hasRole,
    hasAllPermissions,
    hasAnyPermission,
  ])

  // Show fallback while checking permissions
  if (requireAuth && !isAuthenticated) {
    return <>{fallback}</>
  }

  // Render children if all checks pass
  return <>{children}</>
}

/**
 * Higher-order component for route protection
 */
export function withRouteProtection<P extends object>(
  Component: React.ComponentType<P>,
  protectionConfig: Omit<RouteProtectionProps, 'children'>
) {
  return function ProtectedComponent(props: P) {
    return (
      <RouteProtection {...protectionConfig}>
        <Component {...props} />
      </RouteProtection>
    )
  }
}

/**
 * Specialized route protection components
 */

// Admin route protection
export function AdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection requireAdmin redirectTo={ROUTES.POS.DASHBOARD}>
      {children}
    </RouteProtection>
  )
}

// Super admin route protection
export function SuperAdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection requireSuperAdmin redirectTo={ROUTES.POS.DASHBOARD}>
      {children}
    </RouteProtection>
  )
}

// Authenticated route protection
export function AuthRoute({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection requireAuth>
      {children}
    </RouteProtection>
  )
}
