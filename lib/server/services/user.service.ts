import bcrypt from 'bcryptjs'

import {
  CreateUserRequest,
  UpdateUserRequest,
  type UserQuery
} from '@/lib/server/validations/user.schema'
import { prisma } from '@/lib/server/prisma'
import { mediaService } from '@/lib/server/services/media.service'
import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

const userListSelect = {
  id: true,
  name: true,
  email: true,
  avatar: true,
  staffCode: true,
  hotkey: true,
  isActive: true,
  mustChangePassword: true,
  lockedUntil: true,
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
      slug: true,
      loginCode: true
    }
  }
} as const

const userDetailSelect = {
  ...userListSelect,
  roles: {
    select: {
      id: true,
      name: true,
      permissions: {
        select: {
          id: true,
          resource: true,
          action: true
        }
      }
    }
  }
} as const

function normalizeStaffCode(staffCode?: string) {
  if (!staffCode) return null
  return normalizeAuthCode(staffCode)
}

export const userService = {
  async getUsers(params: UserQuery) {
    const { tenantId, includeGlobal, page = 1, limit = 10, search, roleId, isActive } = params

    const whereClause: any = {}

    if (includeGlobal === true) {
      if (tenantId) {
        whereClause.OR = [
          { tenantId: null },
          { tenantId }
        ]
      }
    } else if (tenantId) {
      whereClause.tenantId = tenantId
    } else {
      whereClause.tenantId = { not: null }
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { staffCode: { contains: normalizeAuthCode(search), mode: 'insensitive' } }
      ]
    }

    if (roleId) {
      whereClause.roles = {
        some: { id: roleId }
      }
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive
    }

    const [users, total] = await Promise.all([
      prisma.userProfile.findMany({
        where: whereClause,
        select: userListSelect,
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

  async getUserById(id: string) {
    return await prisma.userProfile.findUnique({
      where: { id },
      select: userDetailSelect
    })
  },

  async createUser(data: CreateUserRequest, uploadedById: string) {
    let hashedPin: string | undefined

    if (data.pin) {
      hashedPin = await bcrypt.hash(data.pin, 12)
    }

    await mediaService.runOpportunisticCleanup()

    try {
      const deleteMediaIds: string[] = []
      const normalizedStaffCode = data.tenantId ? normalizeStaffCode(data.staffCode) : null

      const user = await prisma.$transaction(async (tx) => {
        const createdUser = await tx.userProfile.create({
          data: {
            name: data.name,
            email: data.email,
            staffCode: normalizedStaffCode,
            hotkey: data.hotkey ?? null,
            pin: hashedPin,
            tenantId: data.tenantId ?? null,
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
          select: userListSelect
        })
      })

      await mediaService.deleteManagedMediaByIds(deleteMediaIds)
      return user
    } catch (error: any) {
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0] || 'field'
        throw new Error(`A user with this ${field} already exists`)
      }

      throw error
    }
  },

  async updateUser(id: string, data: UpdateUserRequest, uploadedById: string) {
    let hashedPin: string | undefined

    if (data.pin) {
      hashedPin = await bcrypt.hash(data.pin, 12)
    }

    await mediaService.runOpportunisticCleanup()

    const updateData: any = {
      name: data.name,
      email: data.email,
      isActive: data.isActive
    }

    if (data.tenantId !== undefined) {
      updateData.tenantId = data.tenantId || null
      updateData.staffCode = data.tenantId ? normalizeStaffCode(data.staffCode) : null
    } else if (data.staffCode !== undefined) {
      updateData.staffCode = normalizeStaffCode(data.staffCode)
    }

    if (data.hotkey !== undefined) {
      updateData.hotkey = data.hotkey || null
    }

    if (hashedPin) {
      updateData.pin = hashedPin
    }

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
        select: userListSelect
      })
    })

    await mediaService.deleteManagedMediaByIds(deleteMediaIds)
    return user
  },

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
