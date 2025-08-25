import bcrypt from 'bcryptjs'

import {
  CreateUserRequest,
  UpdateUserRequest,
  type UserQuery
} from '@/lib/server/validations/user.schema'
import { prisma } from '@/lib/server/prisma'

export class UserService {
  /**
   * Get all users with filtering and pagination
   */
  static async getUsers(params: UserQuery) {
    const { tenantId, includeGlobal, page = 1, limit = 10, search, roleId, isActive } = params
    
    // Build where clause
    const whereClause: any = {}
    
    if (includeGlobal === true) {
      if (tenantId) {
        whereClause.OR = [
          { tenantId: null }, // Global users
          { tenantId: tenantId } // Tenant-specific users
        ]
      }
    } else if (tenantId) {
      whereClause.tenantId = tenantId
    } else {
      whereClause.tenantId = { not: null }
    }
    
    // Add search filter
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    // Add role filter
    if (roleId) {
      whereClause.roles = {
        some: { id: roleId }
      }
    }
    
    // Add active filter
    if (isActive !== undefined) {
      whereClause.isActive = isActive
    }
    
    const [users, total] = await Promise.all([
      prisma.userProfile.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          isActive: true,
          tenantId: true,
          createdAt: true,
          updatedAt: true,
          roles: {
            select: {
              id: true,
              name: true
            }
          },
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.userProfile.count({ where: whereClause })
    ])
    
    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: string) {
    return await prisma.userProfile.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isActive: true,
        tenantId: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: {
            id: true,
            name: true,
            permissions: {
              select: {
                resource: true,
                action: true
              }
            }
          }
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    })
  }

  /**
   * Create new user
   */
  static async createUser(data: CreateUserRequest) {
    let hashedPin: string | undefined
    if (data.pin) {
      hashedPin = await bcrypt.hash(data.pin, 12)
    }
    
    try {
      return await prisma.userProfile.create({
        data: {
          name: data.name,
          email: data.email,
          pin: hashedPin,
          tenantId: data.tenantId,
          roles: {
            connect: data.roleIds.map(id => ({ id }))
          }
        },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          isActive: true,
          tenantId: true,
          createdAt: true,
          roles: {
            select: {
              id: true,
              name: true
            }
          },
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      })
    } catch (error: any) {
      // Handle Prisma unique constraint errors
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0] || 'field'
        throw new Error(`A user with this ${field} already exists`)
      }
      throw error
    }
  }

  /**
   * Update user
   */
  static async updateUser(id: string, data: UpdateUserRequest) {
    let hashedPin: string | undefined
    if (data.pin) {
      hashedPin = await bcrypt.hash(data.pin, 12)
    }
    
    const updateData: any = {
      name: data.name,
      email: data.email,
      tenantId: data.tenantId,
      isActive: data.isActive
    }
    
    if (hashedPin) {
      updateData.pin = hashedPin
    }
    
    // Handle role updates
    if (data.roleIds) {
      updateData.roles = {
        set: data.roleIds.map(roleId => ({ id: roleId }))
      }
    }
    
    return await prisma.userProfile.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isActive: true,
        tenantId: true,
        updatedAt: true,
        roles: {
          select: {
            id: true,
            name: true
          }
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    })
  }

  /**
   * Delete user
   */
  static async deleteUser(id: string) {
    return await prisma.userProfile.delete({
      where: { id }
    })
  }

  /**
   * Assign role to user
   */
  static async assignRole(userId: string, roleId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        roles: {
          connect: { id: roleId }
        }
      },
      select: {
        id: true,
        roles: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })
  }

  /**
   * Remove role from user
   */
  static async removeRole(userId: string, roleId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        roles: {
          disconnect: { id: roleId }
        }
      },
      select: {
        id: true,
        roles: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })
  }

  /**
   * Change user PIN
   */
  static async changePin(id: string, currentPin: string, newPin: string) {
    // Get current user
    const user = await prisma.userProfile.findUnique({
      where: { id },
      select: { pin: true }
    })
    
    if (!user) {
      throw new Error('User not found')
    }
    
    // Verify current PIN
    if (user.pin && !(await bcrypt.compare(currentPin, user.pin))) {
      throw new Error('Current PIN is incorrect')
    }
    
    // Hash and update new PIN
    const hashedPin = await bcrypt.hash(newPin, 12)
    
    return await prisma.userProfile.update({
      where: { id },
      data: { pin: hashedPin },
      select: { id: true }
    })
  }
}
