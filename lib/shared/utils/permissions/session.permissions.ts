import type { PermissionString } from '@/lib/shared/types/permissions.types'

export const SESSION_PERMISSIONS = {
  READ: 'sessions.read' as PermissionString,
  MANAGE: 'sessions.manage' as PermissionString,
}

export const canManageSessions = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return hasPermission(SESSION_PERMISSIONS.MANAGE)
}
