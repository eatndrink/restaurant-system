import type { LoginCredentials } from '@/lib/server/validations/auth.schema'
import type { AccessTokenPayload, RefreshTokenPayload, TokenTenantSettings } from '@/lib/shared/types'
import type { AuthUser } from '@/lib/shared/types/user.types'

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { tokenBlacklistService } from './token-blacklist.service'

import { prisma } from '@/lib/server/prisma'
import { env } from '@/lib/server/env'
import { logger } from '@/lib/shared/utils/logger'

export const authService = {
  async findUserById(userId: string) {
    return await prisma.userProfile.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        pin: true,
        isActive: true,
        tenantId: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            settings: {
              select: {
                taxRate: true,
                serviceCharge: true,
                timezone: true
              }
            }
          }
        },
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
      }
    })
  },

  async verifyPin(hashedPin: string, plainPin: string): Promise<boolean> {
    return await bcrypt.compare(plainPin, hashedPin)
  },

  async updateLastLogin(userId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    })
  },

  async validateLogin(credentials: LoginCredentials) {
    const { userId, pin, tenantId } = credentials

    // Find user
    const user = await authService.findUserById(userId)

    if (!user) {
      return { success: false, error: 'Invalid credentials' }
    }

    if (!user.isActive) {
      return { success: false, error: 'Account is inactive' }
    }

    // Verify PIN
    if (!user.pin || !await authService.verifyPin(user.pin, pin)) {
      return { success: false, error: 'Invalid credentials' }
    }

    // Verify tenant access (if tenantId is provided)
    if (tenantId && user.tenantId !== tenantId) {
      return { success: false, error: 'Access denied for this outlet' }
    }

    return { success: true, user }
  },

  async generateTokenPair(user: {
    id: string
    tenantId: string | null
    name?: string
    tenant?: { 
      id: string
      name: string
      slug: string
      settings?: TokenTenantSettings | null
    } | null
    roles?: Array<{
      id: string
      name: string
      permissions: Array<{ resource: string; action: string }>
    }>
  }): Promise<{
    accessToken: string
    refreshToken: string
    accessExpiresAt: Date
    refreshExpiresAt: Date
  }> {
    let permissions: string[] = []
    let isSuperAdmin = false

    if (user.roles) {
      const permSet = new Set<string>()
      user.roles.forEach(role => {
        if (role.name === 'Super Admin') isSuperAdmin = true
        role.permissions.forEach(perm => {
          permSet.add(`${perm.resource}.${perm.action}`)
        })
      })
      permissions = Array.from(permSet)
    }

    const now = Date.now()

    const accessExpiresAt = new Date(now + 15 * 60 * 1000)
    const accessPayload: AccessTokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      userName: user.name,
      tenantName: user.tenant?.name,
      tenantSettings: user.tenant?.settings,
      permissions,
      isSuperAdmin,
      type: 'access',
      iat: Math.floor(now / 1000),
      exp: Math.floor(accessExpiresAt.getTime() / 1000)
    }

    const refreshExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000)
    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      type: 'refresh',
      iat: Math.floor(now / 1000),
      exp: Math.floor(refreshExpiresAt.getTime() / 1000)
    }

    const accessToken = jwt.sign(accessPayload, env.JWT_SECRET)
    const refreshToken = jwt.sign(refreshPayload, env.JWT_SECRET)

    return {
      accessToken,
      refreshToken,
      accessExpiresAt,
      refreshExpiresAt
    }
  },

  async verifyToken(token: string) {
    try {
      // Check if token is blacklisted first (for instant user revocation)
      if (await tokenBlacklistService.isTokenBlacklisted(token)) {
        logger.debug('Token is blacklisted')
        return null
      }

      // Verify and decode the JWT token
      const payload = jwt.verify(token, env.JWT_SECRET) as any

      // Check if token has required fields
      if (!payload.userId) {
        return null
      }

      // Find and return user with full auth data
      const user = await authService.findUserById(payload.userId)

      // Ensure user is still active
      if (!user || !user.isActive) {
        return null
      }

      return user
    } catch (error) {
      logger.debug('Token verification failed:', error instanceof Error ? error.message : 'Unknown error')
      return null
    }
  },

  async verifyRefreshToken(token: string) {
    try {
      // Check blacklist
      if (await tokenBlacklistService.isTokenBlacklisted(token)) {
        return null
      }

      const payload = jwt.verify(token, env.JWT_SECRET) as any

      // Ensure it's actually a refresh token
      if (!payload.userId || payload.type !== 'refresh') {
        return null
      }

      const user = await authService.findUserById(payload.userId)
      if (!user || !user.isActive) {
        return null
      }

      return user
    } catch (error) {
      logger.debug('Refresh token verification failed:', error instanceof Error ? error.message : 'Unknown error')
      return null
    }
  },

  toAuthUser(user: {
  id: string
  name: string
  email: string
  avatar: string | null
  tenantId: string | null
  tenant: {
    id: string
    name: string
    slug: string
  } | null
  roles: Array<{
    id: string
    name: string
    permissions: Array<{
      id: string
      resource: string
      action: string
    }>
  }>
}): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    tenantId: user.tenantId,
    tenant: user.tenant ? {
      id: user.tenant.id,
      name: user.tenant.name,
      slug: user.tenant.slug
    } : null,
    roles: user.roles.map(role => ({
      id: role.id,
      name: role.name,
      permissions: role.permissions.map(permission => ({
        id: permission.id,
        resource: permission.resource,
        action: permission.action
      }))
    }))
  }
}
}