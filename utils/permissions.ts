import type { User } from '@supabase/supabase-js';
import { prisma } from '@/lib/server/prisma';
import { PermissionAction, PermissionResource, PermissionString } from '@/lib/shared/types/permissions';

export interface UserWithPermissions extends User {
  permissions?: string[];
  roles?: Array<{
    id: string;
    name: string;
    permissions: Array<{
      resource: string;
      action: string;
    }>;
  }>;
}

/**
 * Get user permissions from database
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  try {
    const userWithRoles = await prisma.userProfile.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            permissions: true
          }
        }
      }
    });

    if (!userWithRoles) return [];

    const permissions = new Set<string>();
    
    userWithRoles.roles.forEach(role => {
      role.permissions.forEach(permission => {
        const { resource, action } = permission;
        permissions.add(`${resource}.${action}`);
      });
    });

    return Array.from(permissions);
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    return [];
  }
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(userPermissions: string[], permission: PermissionString): boolean {
  return userPermissions.includes(permission);
}

/**
 * Check if user has any of the provided permissions
 */
export function hasAnyPermission(userPermissions: string[], permissions: PermissionString[]): boolean {
  return permissions.some(permission => userPermissions.includes(permission));
}

/**
 * Check if user has all of the provided permissions
 */
export function hasAllPermissions(userPermissions: string[], permissions: PermissionString[]): boolean {
  return permissions.every(permission => userPermissions.includes(permission));
}

/**
 * Syntactic sugar for permission checks
 */
export function can(userPermissions: string[], action: PermissionAction, resource: PermissionResource): boolean {
  const permission: PermissionString = `${resource}.${action}`;
  return hasPermission(userPermissions, permission);
}

/**
 * Get user role display name
 */
export function getRoleDisplayName(role: string): string {
  const roleNames = {
    admin: 'Administrator',
    manager: 'Manager',
    cashier: 'Cashier',
    waiter: 'Waiter',
  };
  
  return roleNames[role as keyof typeof roleNames] || role;
}

/**
 * Check if user can access admin features (legacy function for compatibility)
 */
export function canAccessAdmin(userPermissions: string[]): boolean {
  return hasAnyPermission(userPermissions, ['users.read', 'roles.read']);
}
