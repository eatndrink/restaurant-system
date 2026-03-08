import bcrypt from 'bcryptjs'

import {
  CreateUserRequest,
  UpdateUserRequest,
  type UserQuery
} from '@/lib/server/validations/user.schema'
import { prisma } from '@/lib/server/prisma'
import { mediaService } from '@/lib/server/services/media.service'

export const userService = {
  /**
   * Get all users with filtering and pagination
   */
  async getUsers(params: UserQuery) {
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
},

  /**
   * Get user by ID
   */
  async getUserById(id: string) {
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
},

  /**
   * Create new user
   */
  async createUser(data: CreateUserRequest, uploadedById: string) {
  let hashedPin: string | undefined
  if (data.pin) {
    hashedPin = await bcrypt.hash(data.pin, 12)
  }

  await mediaService.runOpportunisticCleanup()

  try {
    const deleteMediaIds: string[] = []

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.userProfile.create({
        data: {
          name: data.name,
          email: data.email,
          pin: hashedPin,
          tenantId: data.tenantId,
          roles: {
            connect: data.roleIds.map(id => ({ id }))
          }
        },
      })

      const mediaResult = await mediaService.applyEntityImageChange({
        tx,
        entityType: 'USER',
        entityId: createdUser.id,
        targetTenantId: data.tenantId ?? null,
        uploadId: data.avatarUploadId,
        remove: data.removeAvatar,
        expectedUploadedById: uploadedById,
      })

      deleteMediaIds.push(...mediaResult.deleteMediaIds)

      return tx.userProfile.findUniqueOrThrow({
        where: { id: createdUser.id },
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
    })

    await mediaService.deleteManagedMediaByIds(deleteMediaIds)
    return user
  } catch (error: any) {
    // Handle Prisma unique constraint errors
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'field'
      throw new Error(`A user with this ${field} already exists`)
    }
    throw error
  }
},

  /**
   * Update user
   */
  async updateUser(id: string, data: UpdateUserRequest, uploadedById: string) {
  let hashedPin: string | undefined
  if (data.pin) {
    hashedPin = await bcrypt.hash(data.pin, 12)
  }

  await mediaService.runOpportunisticCleanup()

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

  const deleteMediaIds: string[] = []

  const user = await prisma.$transaction(async (tx) => {
    await tx.userProfile.update({
      where: { id },
      data: updateData,
    })

    const mediaResult = await mediaService.applyEntityImageChange({
      tx,
      entityType: 'USER',
      entityId: id,
      targetTenantId: data.tenantId ?? null,
      uploadId: data.avatarUploadId,
      remove: data.removeAvatar,
      expectedUploadedById: uploadedById,
    })

    deleteMediaIds.push(...mediaResult.deleteMediaIds)

    return tx.userProfile.findUniqueOrThrow({
      where: { id },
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
  })

  await mediaService.deleteManagedMediaByIds(deleteMediaIds)
  return user
},

  /**
   * Delete user
   */
  async deleteUser(id: string) {
  const deleteMediaIds: string[] = []

  const deletedUser = await prisma.$transaction(async (tx) => {
    const attachedMedia = await tx.mediaAsset.findMany({
      where: {
        entityType: 'USER',
        entityId: id,
        status: 'ATTACHED',
      },
      select: { id: true },
    })

    if (attachedMedia.length > 0) {
      deleteMediaIds.push(...attachedMedia.map(media => media.id))
      await tx.mediaAsset.updateMany({
        where: {
          id: {
            in: deleteMediaIds,
          },
        },
        data: {
          status: 'DELETE_PENDING',
          deleteError: null,
        },
      })
    }

    return tx.userProfile.delete({
      where: { id }
    })
  })

  await mediaService.deleteManagedMediaByIds(deleteMediaIds)
  return deletedUser
},

  /**
   * Assign role to user
   */
  async assignRole(userId: string, roleId: string) {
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
},

  /**
   * Remove role from user
   */
  async removeRole(userId: string, roleId: string) {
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
}
