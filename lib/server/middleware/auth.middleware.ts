import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

import { prisma } from '@/lib/server/prisma'
import { env } from '@/lib/server/env'

export interface AuthContext {
  userId: string
  tenantId: string | null
  permissions: string[]
  isSuperAdmin: boolean
}

/**
 * Get user permissions from database
 */
async function getUserPermissions(userId: string): Promise<string[]> {
  try {
    const userWithRoles = await prisma.userProfile.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            permissions: true
          }
        }
      }
    })

    if (!userWithRoles) return []

    const permissions = new Set<string>()
    
    userWithRoles.roles.forEach(role => {
      role.permissions.forEach(permission => {
        const { resource, action } = permission
        permissions.add(`${resource}.${action}`)
      })
    })

    return Array.from(permissions)
  } catch (error) {
    console.error('Error fetching user permissions:', error)
    return []
  }
}

/**
 * Extract user context from JWT token
 */
export async function extractAuthContext(request: NextRequest): Promise<AuthContext | null> {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7) // Remove "Bearer " prefix
    
    // Verify JWT token
    const payload = jwt.verify(token, env.JWT_SECRET) as any
    
    if (!payload.userId) {
      return null
    }

    // Get user permissions from database
    const permissions = await getUserPermissions(payload.userId)
    
    return {
      userId: payload.userId,
      tenantId: payload.tenantId || null,
      permissions,
      isSuperAdmin: payload.isSuperAdmin || false
    }
  } catch (error) {
    console.error('Auth context extraction failed:', error)
    return null
  }
}

/**
 * Middleware to require authentication
 */
export function requireAuth() {
  return async (request: NextRequest, handler: (req: NextRequest, auth: AuthContext) => Promise<NextResponse>) => {
    const authContext = await extractAuthContext(request)
    
    if (!authContext) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      )
    }

    return handler(request, authContext)
  }
}

/**
 * Middleware to require specific permission
 */
export function requirePermission(permission: string) {
  return async (request: NextRequest, handler: (req: NextRequest, auth: AuthContext) => Promise<NextResponse>) => {
    const authContext = await extractAuthContext(request)
    
    if (!authContext) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      )
    }

    // Super admin bypasses all permission checks
    if (authContext.isSuperAdmin) {
      return handler(request, authContext)
    }

    // Check if user has the required permission
    if (!authContext.permissions.includes(permission)) {
      return NextResponse.json(
        { success: false, message: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    return handler(request, authContext)
  }
}
