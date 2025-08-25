import { NextRequest, NextResponse } from 'next/server'

import { 
  createRoleSchema, 
  updateRoleSchema, 
  roleQuerySchema,
  roleIdParamSchema,
  assignPermissionSchema
} from '@/lib/server/validations/role.schema'
import { 
  createApiResponse, 
  createApiError
} from '@/lib/server/utils/api.utils'
import { roleService } from '@/lib/server/services/role.service'

export class RoleController {
  static async getRoles(request: NextRequest) {
    try {
      const { searchParams } = new URL(request.url)
      const queryParams = Object.fromEntries(searchParams.entries())
      
      // Parse and validate query parameters
      const { page = 1, limit = 10, search, isSystem } = roleQuerySchema.parse(queryParams)
      
      const result = await roleService.getRoles({
        page,
        limit,
        search,
        isSystem,
        sortOrder: 'desc'
      })

      return NextResponse.json(createApiResponse(result, 'Roles retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting roles:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve roles', error.message), 
        { status: 500 }
      )
    }
  }

  static async createRole(request: NextRequest) {
    try {
      const body = await request.json()
      const validatedData = createRoleSchema.parse(body)
      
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
  }

  static async getRoleById(request: NextRequest, { params }: { params: { id: string } }) {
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
  }

  static async updateRole(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = roleIdParamSchema.parse(params)
      const body = await request.json()
      const validatedData = updateRoleSchema.parse(body)
      
      const role = await roleService.updateRole(id, validatedData)

      return NextResponse.json(createApiResponse(role, 'Role updated successfully'))
    } catch (error: any) {
      console.error('Error updating role:', error)
      return NextResponse.json(
        createApiError('Failed to update role', error.message), 
        { status: 400 }
      )
    }
  }

  static async deleteRole(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = roleIdParamSchema.parse(params)
      
      await roleService.deleteRole(id)

      return NextResponse.json(createApiResponse(null, 'Role deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting role:', error)
      return NextResponse.json(
        createApiError('Failed to delete role', error.message), 
        { status: 400 }
      )
    }
  }

  static async assignPermission(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = roleIdParamSchema.parse(params)
      const body = await request.json()
      const { permissionId } = assignPermissionSchema.parse(body)
      
      const role = await roleService.assignPermission(id, permissionId)

      return NextResponse.json(createApiResponse(role, 'Permission assigned successfully'))
    } catch (error: any) {
      console.error('Error assigning permission:', error)
      return NextResponse.json(
        createApiError('Failed to assign permission', error.message), 
        { status: 400 }
      )
    }
  }

  static async removePermission(request: NextRequest, { params }: { params: { id: string; permissionId: string } }) {
    try {
      const { id } = roleIdParamSchema.parse({ id: params.id })
      const permissionId = params.permissionId // permissionId from URL params
      
      const role = await roleService.removePermission(id, permissionId)

      return NextResponse.json(createApiResponse(role, 'Permission removed successfully'))
    } catch (error: any) {
      console.error('Error removing permission:', error)
      return NextResponse.json(
        createApiError('Failed to remove permission', error.message), 
        { status: 400 }
      )
    }
  }

  static async getAllPermissions(_request: NextRequest) {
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
