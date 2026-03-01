'use client'

import type { PermissionString, PermissionAction, PermissionResource } from '@/lib/shared/types/permissions.types'

import { ReactNode } from 'react'

import { usePermissions } from '@/lib/client/hooks/usePermissions'

interface PermissionGateProps {
  children: ReactNode

  // Single permission check
  permission?: PermissionString

  // Multiple permission checks
  permissions?: PermissionString[]
  requireAll?: boolean // true = AND logic, false = OR logic (default: false)

  // Alternative: resource + action format
  resource?: PermissionResource
  action?: PermissionAction

  // Role-based checks
  role?: string
  requireSuperAdmin?: boolean
  requireAdmin?: boolean

  // Fallback content when permission denied
  fallback?: ReactNode

  // Show loading state while checking permissions
  loading?: ReactNode
}

/**
 * PermissionGate - Declarative permission checking component
 * 
 * Examples:
 * <PermissionGate permission="users.create">
 *   <CreateUserButton />
 * </PermissionGate>
 * 
 * <PermissionGate permissions={['users.update', 'users.delete']}>
 *   <EditUserButton />
 * </PermissionGate>
 * 
 * <PermissionGate resource="orders" action="create">
 *   <CreateOrderButton />
 * </PermissionGate>
 * 
 * <PermissionGate requireSuperAdmin fallback={<div>Admin only</div>}>
 *   <AdminPanel />
 * </PermissionGate>
 */
export function PermissionGate({
  children,
  permission,
  permissions,
  requireAll = false,
  resource,
  action,
  role,
  requireSuperAdmin = false,
  requireAdmin = false,
  fallback = null,
  loading = null,
}: PermissionGateProps) {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    can,
    hasRole,
    isSuperAdmin,
    canAccessAdmin,
    isAuthenticated,
  } = usePermissions()

  // Show loading if user data is not yet available
  if (!isAuthenticated && loading) {
    return <>{loading}</>
  }

  // If not authenticated, deny access
  if (!isAuthenticated) {
    return <>{fallback}</>
  }

  // Check super admin requirement
  if (requireSuperAdmin && !isSuperAdmin()) {
    return <>{fallback}</>
  }

  // Check admin requirement (can access admin features)
  if (requireAdmin && !canAccessAdmin()) {
    return <>{fallback}</>
  }

  // Check specific role requirement
  if (role && !hasRole(role)) {
    return <>{fallback}</>
  }

  // Check single permission (string format)
  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>
  }

  // Check resource + action format
  if (resource && action && !can(action, resource)) {
    return <>{fallback}</>
  }

  // Check multiple permissions
  if (permissions && permissions.length > 0) {
    const hasAccess = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions)

    if (!hasAccess) {
      return <>{fallback}</>
    }
  }

  // All checks passed, render children
  return <>{children}</>
}
