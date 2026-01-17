import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse } from 'next/server'

import {
  roleIdParamSchema,
  CreateRoleRequest,
  UpdateRoleRequest,
  type RoleQuery
} from '@/lib/server/validations/role.schema'
import {
  createApiResponse,
  createApiError
} from '@/lib/server/utils/api.utils'
import { roleService } from '@/lib/server/services/role.service'

export const roleController = {
  async getRoles(queryParams: RoleQuery, _context: AuthContext) {
    try {
      const result = await roleService.getRoles(queryParams)

      return NextResponse.json(createApiResponse(result, 'Roles retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting roles:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve roles', error.message),
        { status: 500 }
      )
    }
  },

  async createRole(validatedData: CreateRoleRequest, _context: AuthContext) {
    try {
      const role = await roleService.createRole(validatedData)

      return NextResponse.json(
        createApiResponse(role, 'Role created successfully'),
        { status: 201 }
      )
    } catch (error: any) {
      console.error('Error creating role:', error)
      return NextResponse.json(
        createApiError('Failed to create role', error.message),
        { status: 400 }
      )
    }
  },

  async getRoleById(_context: AuthContext, params: { id: string }) {
    try {
      const { id } = roleIdParamSchema.parse(params)

      const role = await roleService.getRoleById(id)

      if (!role) {
        return NextResponse.json(
          createApiError('Role not found'),
          { status: 404 }
        )
      }

      return NextResponse.json(createApiResponse(role, 'Role retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting role:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve role', error.message),
        { status: 500 }
      )
    }
  },

  async updateRole(id: string, validatedData: UpdateRoleRequest, _context: AuthContext) {
    try {
      const role = await roleService.updateRole(id, validatedData)

      return NextResponse.json(createApiResponse(role, 'Role updated successfully'))
    } catch (error: any) {
      console.error('Error updating role:', error)
      return NextResponse.json(
        createApiError('Failed to update role', error.message),
        { status: 400 }
      )
    }
  },

  async deleteRole(id: string, _context: AuthContext) {
    try {
      await roleService.deleteRole(id)

      return NextResponse.json(createApiResponse(null, 'Role deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting role:', error)
      return NextResponse.json(
        createApiError('Failed to delete role', error.message),
        { status: 400 }
      )
    }
  },

  async assignPermission(roleId: string, permissionId: string, _context: AuthContext) {
    try {
      const role = await roleService.assignPermission(roleId, permissionId)

      return NextResponse.json(createApiResponse(role, 'Permission assigned successfully'))
    } catch (error: any) {
      console.error('Error assigning permission:', error)
      return NextResponse.json(
        createApiError('Failed to assign permission', error.message),
        { status: 400 }
      )
    }
  },

  async removePermission(roleId: string, permissionId: string, _context: AuthContext) {
    try {
      const role = await roleService.removePermission(roleId, permissionId)

      return NextResponse.json(createApiResponse(role, 'Permission removed successfully'))
    } catch (error: any) {
      console.error('Error removing permission:', error)
      return NextResponse.json(
        createApiError('Failed to remove permission', error.message),
        { status: 400 }
      )
    }
  },

  async getAllPermissions(_context: AuthContext) {
    try {
      const permissions = await roleService.getAllPermissions()

      return NextResponse.json(createApiResponse(permissions, 'Permissions retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting permissions:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve permissions', error.message),
        { status: 500 }
      )
    }
  }
}
