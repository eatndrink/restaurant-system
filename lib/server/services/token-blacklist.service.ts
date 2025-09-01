import { prisma } from '@/lib/server/prisma'

/**
 * Token Blacklist Service for immediate user revocation
 * Stores blacklisted tokens in database for persistence across server restarts
 */

export interface BlacklistedToken {
  token: string
  userId: string
  type: 'ACCESS' | 'REFRESH'
  blacklistedAt: Date
  expiresAt: Date
  reason?: string
}

/**
 * Hash token for secure storage (don't store raw tokens)
 */
function hashToken(token: string): string {
  const crypto = require('crypto')
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Add token to blacklist database
 */
export async function blacklistToken(
  token: string, 
  userId: string, 
  type: 'ACCESS' | 'REFRESH',
  expiresAt: Date,
  reason?: string
): Promise<boolean> {
  try {
    await prisma.tokenBlacklist.create({
      data: {
        tokenHash: hashToken(token),
        userId,
        tokenType: type,
        reason,
        expiresAt
      }
    })
    
    console.log(`🚫 Token blacklisted: ${type} for user ${userId}`)
    return true
  } catch (error) {
    console.error('Failed to blacklist token:', error)
    return false
  }
}

/**
 * Check if token is blacklisted in database
 */
export async function isTokenBlacklisted(token: string): Promise<boolean> {
  try {
    const blacklistedToken = await prisma.tokenBlacklist.findUnique({
      where: { 
        tokenHash: hashToken(token)
      },
      select: { id: true }
    })
    
    return !!blacklistedToken
  } catch (error) {
    console.error('Failed to check token blacklist:', error)
    // Fail open for availability - if DB check fails, allow token
    return false
  }
}

/**
 * Blacklist all tokens for a user (when user is revoked)
 */
export async function blacklistAllUserTokens(userId: string, reason: string = 'User revoked'): Promise<boolean> {
  try {
    // Note: In a real implementation, you'd track active tokens
    // For now, we rely on the user.isActive check in verifyToken
    console.log(`🚫 User ${userId} marked for token revocation: ${reason}`)
    return true
  } catch (error) {
    console.error('Failed to blacklist user tokens:', error)
    return false
  }
}

/**
 * Clean expired blacklisted tokens (cleanup job)
 */
export async function cleanupExpiredBlacklistedTokens(): Promise<number> {
  try {
    const result = await prisma.tokenBlacklist.deleteMany({
      where: {
        expiresAt: {
          lte: new Date() // Delete tokens that have already expired
        }
      }
    })
    
    console.log(`🧹 Cleaned up ${result.count} expired blacklisted tokens`)
    return result.count
  } catch (error) {
    console.error('Failed to cleanup blacklisted tokens:', error)
    return 0
  }
}

/**
 * Get blacklisted tokens for a user (for admin purposes)
 */
export async function getUserBlacklistedTokens(userId: string) {
  try {
    return await prisma.tokenBlacklist.findMany({
      where: { userId },
      orderBy: { blacklistedAt: 'desc' },
      select: {
        id: true,
        tokenType: true,
        reason: true,
        blacklistedAt: true,
        expiresAt: true
      }
    })
  } catch (error) {
    console.error('Failed to get user blacklisted tokens:', error)
    return []
  }
}
