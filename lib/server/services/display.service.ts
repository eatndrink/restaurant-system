import type { DisplayLoginInput } from '@/lib/server/validations/display.schema'
import type { DisplayTokenPayload, DisplayOrder } from '@/lib/shared/types'

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { prisma } from '@/lib/server/prisma'
import { getEnv } from '@/lib/server/env'
import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

const DISPLAY_TOKEN_EXPIRY_DAYS = 30

export const displayService = {
  async validateDisplayLogin(data: DisplayLoginInput) {
    const normalizedCode = normalizeAuthCode(data.outletCode)

    const tenant = await prisma.tenant.findFirst({
      where: {
        loginCode: normalizedCode,
        isActive: true,
      },
      include: {
        settings: {
          select: {
            enableSelfServiceDisplay: true,
            displayPin: true,
          },
        },
      },
    })

    if (!tenant) {
      return null
    }

    if (!tenant.settings?.enableSelfServiceDisplay) {
      return null
    }

    if (!tenant.settings.displayPin) {
      return null
    }

    const pinMatch = await bcrypt.compare(data.displayPin, tenant.settings.displayPin)
    if (!pinMatch) {
      return null
    }

    return { tenantId: tenant.id, tenantName: tenant.name }
  },

  generateDisplayToken(tenantId: string, tenantName: string) {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + DISPLAY_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000)

    const payload: Omit<DisplayTokenPayload, 'iat' | 'exp'> & { iat: number; exp: number } = {
      tenantId,
      tenantName,
      type: 'display',
      iat: Math.floor(now.getTime() / 1000),
      exp: Math.floor(expiresAt.getTime() / 1000),
    }

    const token = jwt.sign(payload, getEnv().JWT_SECRET)

    return { token, expiresAt }
  },

  verifyDisplayToken(token: string): DisplayTokenPayload | null {
    try {
      const payload = jwt.verify(token, getEnv().JWT_SECRET) as DisplayTokenPayload
      if (payload.type !== 'display') {
        return null
      }
      return payload
    } catch {
      return null
    }
  },

  async getActiveOrdersForDisplay(tenantId: string): Promise<DisplayOrder[]> {
    const openSession = await prisma.businessSession.findFirst({
      where: {
        tenantId,
        status: 'OPEN',
      },
      select: { id: true },
    })

    if (!openSession) {
      return []
    }

    const orders = await prisma.order.findMany({
      where: {
        tenantId,
        sessionId: openSession.id,
        status: { in: ['CONFIRMED', 'READY'] },
        type: { in: ['DINE_IN', 'TAKEAWAY'] },
      },
      select: {
        id: true,
        sessionSequence: true,
        status: true,
        type: true,
        estimatedPrepTime: true,
        createdAt: true,
      },
      orderBy: { sessionSequence: 'asc' },
    })

    return orders.map((order) => ({
      id: order.id,
      sessionSequence: order.sessionSequence ?? 0,
      status: order.status,
      type: order.type,
      estimatedPrepTime: order.estimatedPrepTime ?? undefined,
      createdAt: order.createdAt.toISOString(),
    }))
  },
}
