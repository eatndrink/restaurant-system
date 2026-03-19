import {
  CreateRoleRequest,
  UpdateRoleRequest,
  type RoleQuery
} from '@/lib/server/validations/role.schema'
import { prisma } from '@/lib/server/prisma'

const BUILTIN_RUNTIME_PERMISSIONS = [
  {
    resource: 'orders',
    action: 'manage',
    description: 'Assign and reassign responsible staff on orders'
  }
] as const

async function ensureBuiltinPermissions() {
  await Promise.all(
    BUILTIN_RUNTIME_PERMISSIONS.map((permission) => (
      prisma.permission.upsert({
        where: {
          resource_action: {
            resource: permission.resource,
            action: permission.action,
          }
        },
        update: {
          description: permission.description,
        },
        create: permission,
      })
    ))
  )
}

export const roleService = {
  /**
   * Get all roles with filtering and pagination
   */
  async getRoles(params: RoleQuery) {
    const { page = 1, limit = 10, search, isSystem } = params
    
    // Build where clause
    const whereClause: any = {}
    
    // Add search filter
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // Add system filter
    if (isSystem !== undefined) {
      whereClause.isSystem = isSystem
    }
    
    const [roles, total] = await Promise.all([
      prisma.role.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          description: true,
          isSystem: true,
          createdAt: true,
          updatedAt: true,
          permissions: {
            select: {
              id: true,
              resource: true,
              action: true,
              description: true
            }
          },
          _count: {
            select: {
              users: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.role.count({ where: whereClause })
    ])
    
    return {
      roles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  },

  /**
   * Get role by ID
   */
  async getRoleById(id: string) {
    return await prisma.role.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
        updatedAt: true,
        permissions: {
          select: {
            id: true,
            resource: true,
            action: true,
            description: true
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })
  },

  /**
   * Create new role
   */
  async createRole(data: CreateRoleRequest) {
    return await prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        isSystem: data.isSystem || false,
        permissions: {
          connect: data.permissionIds?.map(id => ({ id })) || []
        }
      },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
        permissions: {
          select: {
            id: true,
            resource: true,
            action: true,
            description: true
          }
        }
      }
    })
  },

  /**
   * Update role
   */
  async updateRole(id: string, data: UpdateRoleRequest) {
    const updateData: any = {
      name: data.name,
      description: data.description
    }
    
    // Handle permission updates
    if (data.permissionIds) {
      updateData.permissions = {
        set: data.permissionIds.map(permissionId => ({ id: permissionId }))
      }
    }
    
    return await prisma.role.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        updatedAt: true,
        permissions: {
          select: {
            id: true,
            resource: true,
            action: true,
            description: true
          }
        }
      }
    })
  },

  /**
   * Delete role
   */
  async deleteRole(id: string) {
    // Check if role is system role
    const role = await prisma.role.findUnique({
      where: { id },
      select: { isSystem: true }
    })
    
    if (role?.isSystem) {
      throw new Error('Cannot delete system role')
    }
    
    return await prisma.role.delete({
      where: { id }
    })
  },

  /**
   * Assign permission to role
   */
  async assignPermission(roleId: string, permissionId: string) {
    return await prisma.role.update({
      where: { id: roleId },
      data: {
        permissions: {
          connect: { id: permissionId }
        }
      },
      select: {
        id: true,
        permissions: {
          select: {
            id: true,
            resource: true,
            action: true,
            description: true
          }
        }
      }
    })
  },

  /**
   * Remove permission from role
   */
  async removePermission(roleId: string, permissionId: string) {
    return await prisma.role.update({
      where: { id: roleId },
      data: {
        permissions: {
          disconnect: { id: permissionId }
        }
      },
      select: {
        id: true,
        permissions: {
          select: {
            id: true,
            resource: true,
            action: true,
            description: true
          }
        }
      }
    })
  },

  /**
   * Get all available permissions
   */
  async getAllPermissions() {
    await ensureBuiltinPermissions()

    return await prisma.permission.findMany({
      select: {
        id: true,
        resource: true,
        action: true,
        description: true
      },
      orderBy: [
        { resource: 'asc' },
        { action: 'asc' }
      ]
    })
  }
}
