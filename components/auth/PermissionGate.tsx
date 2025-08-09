'use client'

import { ReactNode } from 'react'
import { usePermissions } from '@/hooks/usePermissions'
import type { PermissionString, PermissionAction, PermissionResource } from '@/lib/shared/types/permissions'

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
    user,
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

/**
 * Specialized permission gates for common use cases
 */

// Admin-only content
export function AdminGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <PermissionGate requireAdmin fallback={fallback}>
      {children}
    </PermissionGate>
  )
}

// Super admin only content
export function SuperAdminGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <PermissionGate requireSuperAdmin fallback={fallback}>
      {children}
    </PermissionGate>
  )
}

// Role-based gate
export function RoleGate({ 
  children, 
  roles, 
  requireAll = false, 
  fallback = null 
}: { 
  children: ReactNode
  roles: string[]
  requireAll?: boolean
  fallback?: ReactNode 
}) {
  const { hasRole } = usePermissions()
  
  const hasAccess = requireAll
    ? roles.every(role => hasRole(role))
    : roles.some(role => hasRole(role))
  
  if (!hasAccess) {
    return <>{fallback}</>
  }
  
  return <>{children}</>
}

// Feature-specific gates
export function UserManagementGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <PermissionGate permissions={['users.create', 'users.read', 'users.update', 'users.delete']} fallback={fallback}>
      {children}
    </PermissionGate>
  )
}

export function RoleManagementGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <PermissionGate permissions={['roles.create', 'roles.read', 'roles.update', 'roles.delete']} fallback={fallback}>
      {children}
    </PermissionGate>
  )
}

export function OrderManagementGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <PermissionGate permissions={['orders.create', 'orders.read', 'orders.update']} fallback={fallback}>
      {children}
    </PermissionGate>
  )
}
