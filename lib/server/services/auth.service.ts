import type { LoginCredentials } from '@/lib/server/validations/auth.schema'

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { prisma } from '@/lib/server/prisma'
import { env } from '@/lib/server/env'

/**
 * Find user by ID with minimal required data for authentication
 */
export async function findUserById(userId: string) {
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
}

/**
 * Verify user PIN
 */
export async function verifyPin(hashedPin: string, plainPin: string): Promise<boolean> {
  return await bcrypt.compare(plainPin, hashedPin)
}

/**
 * Update user last login timestamp
 */
export async function updateLastLogin(userId: string) {
  return await prisma.userProfile.update({
    where: { id: userId },
    data: { 
      lastLoginAt: new Date(),
      pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    }
  })
}

/**
 * Validate user login credentials
 */
export async function validateLogin(credentials: LoginCredentials) {
  const { userId, pin, tenantId } = credentials

  // Find user
  const user = await findUserById(userId)
  
  if (!user) {
    return { success: false, error: 'Invalid credentials' }
  }

  if (!user.isActive) {
    return { success: false, error: 'Account is inactive' }
  }

  // Verify PIN
  if (!user.pin || !await verifyPin(user.pin, pin)) {
    return { success: false, error: 'Invalid credentials' }
  }

  // Verify tenant access (if tenantId is provided)
  if (tenantId && user.tenantId !== tenantId) {
    return { success: false, error: 'Access denied for this outlet' }
  }

  return { success: true, user }
}

/**
 * Generate authentication token with proper JWT
 */
export async function generateToken(userId: string): Promise<string> {
  const payload = {
    userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  }

  return jwt.sign(payload, env.JWT_SECRET)
}
