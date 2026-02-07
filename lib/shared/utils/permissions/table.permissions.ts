import type { PermissionString } from '@/lib/shared/types/permissions.types'

export const TABLE_PERMISSIONS = {
  READ: 'tables.read' as PermissionString,
  CREATE: 'tables.create' as PermissionString,
  UPDATE: 'tables.update' as PermissionString,
  DELETE: 'tables.delete' as PermissionString,
}

export const canManageTables = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(TABLE_PERMISSIONS.CREATE) ||
    hasPermission(TABLE_PERMISSIONS.UPDATE) ||
    hasPermission(TABLE_PERMISSIONS.DELETE)
  )
}

export const canViewTables = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return hasPermission(TABLE_PERMISSIONS.READ)
}
