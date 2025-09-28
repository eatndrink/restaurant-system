export interface Permission {
  id: string;
  resource: string;
  action: string;
  description?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
}

export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'export' | 'manage';
export type PermissionResource = 'users' | 'roles' | 'products' | 'orders' | 'tables' | 'reports' | 'settings' | 'outlets';

export type PermissionString = `${PermissionResource}.${PermissionAction}`;

export interface PermissionCheck {
  hasPermission: (permission: PermissionString) => boolean;
  hasAnyPermission: (permissions: PermissionString[]) => boolean;
  hasAllPermissions: (permissions: PermissionString[]) => boolean;
  can: (action: PermissionAction, resource: PermissionResource) => boolean;
}
