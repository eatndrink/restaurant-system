export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'export' | 'manage' | 'viewAll' | 'adjust' | 'waste';
export type PermissionResource = 'users' | 'roles' | 'products' | 'ingredients' | 'orders' | 'tables' | 'reports' | 'settings' | 'outlets' | 'expenses' | 'dashboard' | 'sessions' | 'cashbook';

export type PermissionString = `${PermissionResource}.${PermissionAction}`;

export interface PermissionCheck {
  hasPermission: (permission: PermissionString) => boolean;
  hasAnyPermission: (permissions: PermissionString[]) => boolean;
  hasAllPermissions: (permissions: PermissionString[]) => boolean;
  can: (action: PermissionAction, resource: PermissionResource) => boolean;
}
