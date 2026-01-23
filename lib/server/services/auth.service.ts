import type { LoginCredentials } from '@/lib/server/validations/auth.schema'

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { tokenBlacklistService } from './token-blacklist.service'

import { prisma } from '@/lib/server/prisma'
import { env } from '@/lib/server/env'
import { logger } from '@/lib/shared/utils/logger'


export const authService = {
  /**
   * Find user by ID with minimal required data for authentication
   */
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
            slug: true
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

  /**
   * Verify user PIN
   */
  async verifyPin(hashedPin: string, plainPin: string): Promise<boolean> {
    return await bcrypt.compare(plainPin, hashedPin)
  },

  /**
   * Update user last login timestamp
   */
  async updateLastLogin(userId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    })
  },

  /**
   * Validate user login credentials
   */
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




  /**
   * Generate dual authentication tokens (access + refresh)
   * OPTIMIZED: Embed user data & permissions in JWT to avoid DB queries
   */
  async generateTokenPair(
    userIdOrUser: string | {
      id: string
      tenantId: string | null
      name?: string
      tenant?: { id: string; name: string; slug: string } | null
      roles?: Array<{
        id: string
        name: string
        permissions: Array<{ resource: string; action: string }>
      }>
    }
  ): Promise<{
    accessToken: string
    refreshToken: string
    accessExpiresAt: Date
    refreshExpiresAt: Date
  }> {
    let userId: string
    let tenantId: string | null
    let userName: string | undefined
    let tenantName: string | undefined
    let permissions: string[] = []
    let isSuperAdmin = false

    // Support both userId string (legacy) and user object (optimized)
    if (typeof userIdOrUser === 'string') {
      const user = await authService.findUserById(userIdOrUser)
      if (!user) {
        throw new Error('User not found for token generation')
      }
      userId = user.id
      tenantId = user.tenantId
      userName = user.name
      tenantName = user.tenant?.name

      // Build permissions from roles
      const permSet = new Set<string>()
      user.roles.forEach(role => {
        if (role.name === 'Super Admin') isSuperAdmin = true
        role.permissions.forEach(perm => {
          permSet.add(`${perm.resource}.${perm.action}`)
        })
      })
      permissions = Array.from(permSet)
    } else {
      userId = userIdOrUser.id
      tenantId = userIdOrUser.tenantId
      userName = userIdOrUser.name
      tenantName = userIdOrUser.tenant?.name

      // Build permissions if roles provided
      if (userIdOrUser.roles) {
        const permSet = new Set<string>()
        userIdOrUser.roles.forEach(role => {
          if (role.name === 'Super Admin') isSuperAdmin = true
          role.permissions.forEach(perm => {
            permSet.add(`${perm.resource}.${perm.action}`)
          })
        })
        permissions = Array.from(permSet)
      }
    }

    const now = Date.now()

    // Access token - short lived (15 minutes)
    // OPTIMIZATION: Embed permissions to avoid DB query on every request
    const accessExpiresAt = new Date(now + 15 * 60 * 1000)
    const accessPayload = {
      userId,
      tenantId,
      userName,
      tenantName,
      permissions, // 🚀 OPTIMIZATION: Cache permissions in token
      isSuperAdmin, // 🚀 OPTIMIZATION: Cache super admin flag
      type: 'access',
      iat: Math.floor(now / 1000),
      exp: Math.floor(accessExpiresAt.getTime() / 1000)
    }

    // Refresh token - long lived (7 days for POS security)
    const refreshExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000)
    const refreshPayload = {
      userId,
      tenantId,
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

  /**
   * Generate authentication token with proper JWT (Legacy - keep for compatibility)
   */
  async generateToken(userId: string): Promise<string> {
    const { accessToken } = await authService.generateTokenPair(userId)
    return accessToken
  },

  /**
   * Verify JWT token and return user data
   */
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

  /**
   * Verify refresh token specifically
   */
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
  }
}