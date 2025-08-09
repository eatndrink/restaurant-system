import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { 
  createRoleSchema, 
  updateRoleSchema, 
  roleQuerySchema,
  roleIdParamSchema,
  assignPermissionSchema
} from '@/lib/shared/validations/role.schema'
import { 
  createApiResponse, 
  createApiError
} from '@/lib/shared/validations'

export class RoleController {
  static async getRoles(request: NextRequest) {
    try {
      const { searchParams } = new URL(request.url)
      const queryParams = Object.fromEntries(searchParams.entries())
      
      // Parse and validate query parameters
      const { page = 1, limit = 10, search, isSystem } = roleQuerySchema.parse(queryParams)
      
      // Build where clause
      const whereClause: any = {}
      
      if (search) {
        whereClause.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ]
      }
      
      if (isSystem !== undefined) {
        whereClause.isSystem = isSystem
      }
      
      const roles = await prisma.role.findMany({
        where: whereClause,
        include: {
          permissions: true,
          _count: {
            select: { users: true }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      })
      
      // Get total count for pagination
      const total = await prisma.role.count({ where: whereClause })
      
      return NextResponse.json(createApiResponse({
        roles,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }, 'Roles retrieved successfully'))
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
      
      // Create role with permissions
      const role = await prisma.role.create({
        data: {
          name: validatedData.name,
          description: validatedData.description,
          isSystem: false, // Custom roles are never system roles
          permissions: {
            connect: validatedData.permissionIds?.map(id => ({ id })) || []
          }
        },
        include: {
          permissions: true,
          _count: {
            select: { users: true }
          }
        }
      })
      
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
      
      const role = await prisma.role.findUnique({
        where: { id },
        include: {
          permissions: true,
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          _count: {
            select: { users: true }
          }
        }
      })
      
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
      
      // Check if role is system role
      const existingRole = await prisma.role.findUnique({
        where: { id },
        select: { isSystem: true, name: true }
      })
      
      if (!existingRole) {
        return NextResponse.json(
          createApiError('Role not found'), 
          { status: 404 }
        )
      }
      
      if (existingRole.isSystem && existingRole.name === 'Super Admin') {
        return NextResponse.json(
          createApiError('Super Admin role cannot be modified'), 
          { status: 400 }
        )
      }
      
      const updateData: any = {
        name: validatedData.name,
        description: validatedData.description
      }
      
      // Handle permission updates
      if (validatedData.permissionIds !== undefined) {
        updateData.permissions = {
          set: validatedData.permissionIds.map(permissionId => ({ id: permissionId }))
        }
      }
      
      const role = await prisma.role.update({
        where: { id },
        data: updateData,
        include: {
          permissions: true,
          _count: {
            select: { users: true }
          }
        }
      })
      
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
      
      // Check if role exists and can be deleted
      const role = await prisma.role.findUnique({
        where: { id },
        include: {
          _count: {
            select: { users: true }
          }
        }
      })
      
      if (!role) {
        return NextResponse.json(
          createApiError('Role not found'), 
          { status: 404 }
        )
      }
      
      if (role.isSystem) {
        return NextResponse.json(
          createApiError('System roles cannot be deleted'), 
          { status: 400 }
        )
      }
      
      if (role._count.users > 0) {
        return NextResponse.json(
          createApiError('Cannot delete role with assigned users'), 
          { status: 400 }
        )
      }
      
      await prisma.role.delete({
        where: { id }
      })
      
      return NextResponse.json(createApiResponse(null, 'Role deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting role:', error)
      return NextResponse.json(
        createApiError('Failed to delete role', error.message), 
        { status: 500 }
      )
    }
  }

  static async assignPermission(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = roleIdParamSchema.parse(params)
      const body = await request.json()
      const { permissionId } = assignPermissionSchema.parse(body)
      
      const role = await prisma.role.update({
        where: { id },
        data: {
          permissions: {
            connect: { id: permissionId }
          }
        },
        include: {
          permissions: true
        }
      })
      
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
      
      const role = await prisma.role.update({
        where: { id },
        data: {
          permissions: {
            disconnect: { id: permissionId }
          }
        },
        include: {
          permissions: true
        }
      })
      
      return NextResponse.json(createApiResponse(role, 'Permission removed successfully'))
    } catch (error: any) {
      console.error('Error removing permission:', error)
      return NextResponse.json(
        createApiError('Failed to remove permission', error.message), 
        { status: 400 }
      )
    }
  }

  static async getAllPermissions(request: NextRequest) {
    try {
      const permissions = await prisma.permission.findMany({
        orderBy: [
          { resource: 'asc' },
          { action: 'asc' }
        ]
      })
      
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
