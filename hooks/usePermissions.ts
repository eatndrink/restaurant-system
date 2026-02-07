import type { PermissionAction, PermissionResource, PermissionString } from '@/lib/shared/types/permissions.types'

import { useAuthStore } from '@/lib/client/stores'

/**
 * Hook for permission checking in React components
 */
export function usePermissions() {
  const { user, hasPermission: storeHasPermission, hasRole, isSuperAdmin } = useAuthStore()

  const hasPermission = (permission: PermissionString): boolean => {
    if (!user) return false
    const [resource, action] = permission.split('.') as [PermissionResource, PermissionAction]
    return storeHasPermission(resource, action)
  }

  const hasAnyPermission = (permissions: PermissionString[]): boolean => {
    return permissions.some(permission => hasPermission(permission))
  }

  const hasAllPermissions = (permissions: PermissionString[]): boolean => {
    return permissions.every(permission => hasPermission(permission))
  }

  const can = (action: PermissionAction, resource: PermissionResource): boolean => {
    if (!user) return false
    return storeHasPermission(resource, action)
  }

  const canAccessAdmin = (): boolean => {
    return hasAnyPermission(['users.read', 'roles.read', 'settings.read'])
  }

  const canManageUsers = (): boolean => {
    return hasAnyPermission(['users.create', 'users.update', 'users.delete'])
  }

  const canManageRoles = (): boolean => {
    return hasAnyPermission(['roles.create', 'roles.update', 'roles.delete'])
  }

  const canViewReports = (): boolean => {
    return hasPermission('reports.read')
  }

  const canManageSettings = (): boolean => {
    return hasPermission('settings.update')
  }

  const canManageOutlets = (): boolean => {
    return hasPermission('outlets.manage')
  }

  return {
    // Core permission functions
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    can,
    
    // Role-based checks
    hasRole,
    isSuperAdmin,
    
    // Feature-specific shortcuts
    canAccessAdmin,
    canManageUsers,
    canManageRoles,
    canViewReports,
    canManageSettings,
    canManageOutlets,
    
    // User info
    user,
    isAuthenticated: !!user,
  }
}
