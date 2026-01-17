import { prisma } from '@/lib/server/prisma'

export const userRevocationService = {
  /**
   * Revoke user access immediately
   * - Deactivate user account
   * - User tokens will be invalidated due to isActive check
   * - Force immediate logout
   */
  async revokeUserAccess(userId: string, revokedBy: string, _reason?: string) {
    try {
      console.log(`🚫 Revoking access for user ${userId} by ${revokedBy}`)

      // 1. Deactivate user account
      await prisma.userProfile.update({
        where: { id: userId },
        data: {
          isActive: false,
          // You could add revocation tracking fields here
          // revokedAt: new Date(),
          // revokedBy: revokedBy,
          // revocationReason: reason
        }
      })

      // 2. Blacklist all active tokens (using temp service for now)
      // In a real implementation, you'd query all user tokens and blacklist them
      // For now, we'll rely on the isActive check in verifyToken

      console.log(`✅ User ${userId} access revoked successfully`)

      return {
        success: true,
        message: 'User access revoked successfully',
        revokedAt: new Date()
      }
    } catch (error) {
      console.error('Failed to revoke user access:', error)
      return {
        success: false,
        error: 'Failed to revoke user access'
      }
    }
  },

  /**
   * Restore user access
   */
  async restoreUserAccess(userId: string, restoredBy: string) {
    try {
      console.log(`✅ Restoring access for user ${userId} by ${restoredBy}`)

      await prisma.userProfile.update({
        where: { id: userId },
        data: {
          isActive: true,
          // Clear revocation fields
          // revokedAt: null,
          // revokedBy: null,
          // revocationReason: null
        }
      })

      console.log(`✅ User ${userId} access restored successfully`)

      return {
        success: true,
        message: 'User access restored successfully',
        restoredAt: new Date()
      }
    } catch (error) {
      console.error('Failed to restore user access:', error)
      return {
        success: false,
        error: 'Failed to restore user access'
      }
    }
  },

  /**
   * Bulk revoke access for multiple users
   */
  async bulkRevokeAccess(userIds: string[], revokedBy: string, _reason?: string) {
    try {
      console.log(`🚫 Bulk revoking access for ${userIds.length} users by ${revokedBy}`)

      const result = await prisma.userProfile.updateMany({
        where: {
          id: { in: userIds }
        },
        data: {
          isActive: false
        }
      })

      console.log(`✅ Bulk revoked access for ${result.count} users`)

      return {
        success: true,
        message: `Access revoked for ${result.count} users`,
        revokedCount: result.count,
        revokedAt: new Date()
      }
    } catch (error) {
      console.error('Failed to bulk revoke access:', error)
      return {
        success: false,
        error: 'Failed to bulk revoke access'
      }
    }
  }
}
