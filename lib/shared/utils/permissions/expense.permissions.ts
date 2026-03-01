import type { PermissionString } from '@/lib/shared/types/permissions.types'

export const EXPENSE_PERMISSIONS = {
  READ: 'expenses.read' as PermissionString,
  CREATE: 'expenses.create' as PermissionString,
  UPDATE: 'expenses.update' as PermissionString,
  DELETE: 'expenses.delete' as PermissionString,
}

export const canManageExpenses = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(EXPENSE_PERMISSIONS.CREATE) ||
    hasPermission(EXPENSE_PERMISSIONS.UPDATE) ||
    hasPermission(EXPENSE_PERMISSIONS.DELETE)
  )
}
