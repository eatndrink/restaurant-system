import bcrypt from 'bcryptjs'

import {
  CreateTenantRequest,
  UpdateTenantRequest,
  type TenantQuery,
  UpdateTenantSettingsRequest
} from '@/lib/server/validations/tenant.schema'
import { AppError } from '@/lib/server/errors/app-error'
import { prisma } from '@/lib/server/prisma'
import { mediaService } from '@/lib/server/services/media.service'
import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'
import { isOrderLockStatusValid } from '@/lib/shared/utils/workflow.utils'

export const tenantService = {
  async getTenants(params: TenantQuery) {
    const { page = 1, limit = 10, search, isActive } = params

    const whereClause: any = {}

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive
    }

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where: whereClause,
        include: {
          settings: true,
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
      prisma.tenant.count({ where: whereClause })
    ])

    return {
      tenants,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  },

  async getActiveTenants() {
    return await prisma.tenant.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
    })
  },

  async getTenantById(id: string) {
    return await prisma.tenant.findUnique({
      where: { id },
      include: {
        settings: true,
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

  async createTenant(data: CreateTenantRequest) {
    return await prisma.tenant.create({
      data: {
        name: data.name,
        slug: data.slug,
        loginCode: normalizeAuthCode(data.loginCode),
        address: data.address,
        phone: data.phone,
        settings: {
          create: {
            currency: data.currency || 'PKR',
            taxRate: data.taxRate || 0.0
          }
        }
      },
      include: { settings: true }
    })
  },

  async updateTenant(id: string, data: UpdateTenantRequest) {
    return await prisma.tenant.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        loginCode: data.loginCode ? normalizeAuthCode(data.loginCode) : undefined,
        address: data.address,
        phone: data.phone,
        isActive: data.isActive
      },
      include: { settings: true }
    })
  },

  async disableTenant(id: string) {
    return await prisma.tenant.update({
      where: { id },
      data: { isActive: false }
    })
  },

  async getTenantSettings(tenantId: string) {
    return await prisma.tenantSettings.findUnique({
      where: { tenantId }
    })
  },

  async updateTenantSettings(tenantId: string, data: UpdateTenantSettingsRequest, uploadedById?: string) {
    const currentSettings = await prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: { id: true, workflowTemplate: true }
    })

    const workflowTemplate = data.workflowTemplate ?? currentSettings?.workflowTemplate ?? 'STANDARD'

    if (data.orderLockStatus === 'CANCELLED' || !isOrderLockStatusValid(workflowTemplate, data.orderLockStatus)) {
      throw new AppError(
        'INVALID_ORDER_LOCK_STATUS',
        'Selected lock status is not valid for the chosen workflow.',
        400
      )
    }

    const { receiptLogoUploadId, removeReceiptLogo, displayPin, ...settingsData } = data

    const updateData: Record<string, unknown> = { ...settingsData, workflowTemplate }

    if (displayPin !== undefined) {
      updateData.displayPin = displayPin ? await bcrypt.hash(displayPin, 10) : null
    }
    const deleteMediaIds: string[] = []

    const result = await prisma.$transaction(async (tx) => {
      const settings = await tx.tenantSettings.upsert({
        where: { tenantId },
        create: { tenantId, ...updateData } as any,
        update: updateData as any,
        include: { tenant: true }
      })

      if (receiptLogoUploadId || removeReceiptLogo) {
        const mediaResult = await mediaService.applyEntityImageChange({
          tx,
          entityType: 'TENANT_LOGO',
          entityId: settings.id,
          targetTenantId: tenantId,
          uploadId: receiptLogoUploadId,
          remove: removeReceiptLogo,
          expectedUploadedById: uploadedById,
        })

        deleteMediaIds.push(...mediaResult.deleteMediaIds)
      }

      return tx.tenantSettings.findUniqueOrThrow({
        where: { id: settings.id },
        include: { tenant: true }
      })
    })

    if (deleteMediaIds.length > 0) {
      mediaService.deleteManagedMediaByIds(deleteMediaIds).catch(() => {})
    }

    return result
  }
}
