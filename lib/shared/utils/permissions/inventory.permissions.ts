import type { PermissionString } from '@/lib/shared/types/permissions.types'

export const PRODUCT_PERMISSIONS = {
  READ: 'products.read' as PermissionString,
  CREATE: 'products.create' as PermissionString,
  UPDATE: 'products.update' as PermissionString,
  DELETE: 'products.delete' as PermissionString,
}

export const INGREDIENT_PERMISSIONS = {
  READ: 'ingredients.read' as PermissionString,
  CREATE: 'ingredients.create' as PermissionString,
  UPDATE: 'ingredients.update' as PermissionString,
  DELETE: 'ingredients.delete' as PermissionString,
  ADJUST: 'ingredients.adjust' as PermissionString,
  WASTE: 'ingredients.waste' as PermissionString,
}

export const CATEGORY_PERMISSIONS = {
  READ: 'products.read' as PermissionString,
  CREATE: 'products.create' as PermissionString,
  UPDATE: 'products.update' as PermissionString,
  DELETE: 'products.delete' as PermissionString,
}

export const VARIANT_PERMISSIONS = {
  READ: 'products.read' as PermissionString,
  CREATE: 'products.create' as PermissionString,
  UPDATE: 'products.update' as PermissionString,
  DELETE: 'products.delete' as PermissionString,
}

export const canManageProducts = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(PRODUCT_PERMISSIONS.CREATE) ||
    hasPermission(PRODUCT_PERMISSIONS.UPDATE) ||
    hasPermission(PRODUCT_PERMISSIONS.DELETE)
  )
}

export const canManageIngredients = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(INGREDIENT_PERMISSIONS.CREATE) ||
    hasPermission(INGREDIENT_PERMISSIONS.UPDATE) ||
    hasPermission(INGREDIENT_PERMISSIONS.DELETE)
  )
}

export const canManageCategories = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(CATEGORY_PERMISSIONS.CREATE) ||
    hasPermission(CATEGORY_PERMISSIONS.UPDATE) ||
    hasPermission(CATEGORY_PERMISSIONS.DELETE)
  )
}

export const canManageVariants = (
  hasPermission: (permission: PermissionString) => boolean
): boolean => {
  return (
    hasPermission(VARIANT_PERMISSIONS.CREATE) ||
    hasPermission(VARIANT_PERMISSIONS.UPDATE) ||
    hasPermission(VARIANT_PERMISSIONS.DELETE)
  )
}
