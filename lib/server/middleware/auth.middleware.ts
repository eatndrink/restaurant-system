import type { NextRequest } from 'next/server'

import { logger } from '@/lib/shared/utils/logger'


/**
 * Enhanced Authentication Middleware with HttpOnly Cookie Support
 * Verifies JWT tokens and attaches user data to request
 * Includes tenantId in JWT payload for security
 */

export interface AuthenticatedRequest extends NextRequest {
  user?: {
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
        resource: string
        action: string
      }>
    }>
  }
  tenantId?: string | null // Direct access to tenantId from JWT (immutable)
}

/**
 * Enhanced auth context with secure tenantId from JWT
 */
export interface AuthContext {
  userId: string
  tenantId: string | null // From JWT payload - trusted source
  permissions: string[]
  isSuperAdmin: boolean
  user: AuthenticatedRequest['user']
}

export async function extractAuthContext(request: NextRequest): Promise<AuthContext | null> {
  try {
    const accessToken = request.cookies.get('access-token')?.value ||
                       request.headers.get('authorization')?.substring(7)

    if (!accessToken) {
      return null
    }

    const jwt = await import('jsonwebtoken')
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET!) as any

    if (payload.type !== 'access') {
      return null
    }

    if (!payload.permissions || !Array.isArray(payload.permissions)) {
      return null
    }

    const userData = {
      id: payload.userId,
      name: payload.userName || 'Unknown',
      email: '',
      avatar: null,
      tenantId: payload.tenantId,
      tenant: payload.tenantName ? {
        id: payload.tenantId || '',
        name: payload.tenantName,
        slug: ''
      } : null,
      roles: []
    }

    return {
      userId: payload.userId,
      tenantId: payload.tenantId || null,
      permissions: payload.permissions,
      isSuperAdmin: payload.isSuperAdmin || false,
      user: userData
    }
  } catch (error) {
    logger.error('Auth context extraction failed:', error)
    return null
  }
}

/**
 * Higher-order function to protect API routes
 * Usage: export const GET = withAuth(async (request, context) => { ... })
 */
export function withAuth<T extends any[]>(
  handler: (request: AuthenticatedRequest, context: AuthContext, ...args: T) => Promise<Response>
) {
  return async (request: NextRequest, ...args: T): Promise<Response> => {
    const authContext = await extractAuthContext(request)
    
    if (!authContext) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Authentication required'
        }),
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    // Attach user data to request
    const authenticatedRequest = request as AuthenticatedRequest
    authenticatedRequest.user = authContext.user
    authenticatedRequest.tenantId = authContext.tenantId

    return handler(authenticatedRequest, authContext, ...args)
  }
}

/**
 * Middleware to require specific permission
 */
export function withPermission<T extends any[]>(
  permission: string,
  handler: (request: AuthenticatedRequest, context: AuthContext, ...args: T) => Promise<Response>
) {
  return withAuth(async (request: AuthenticatedRequest, context: AuthContext, ...args: T) => {
    // Super admin bypasses all permission checks
    if (context.isSuperAdmin) {
      return handler(request, context, ...args)
    }

    // Check if user has the required permission
    if (!context.permissions.includes(permission)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Insufficient permissions'
        }),
        { 
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    return handler(request, context, ...args)
  })
}

/**
 * Tenant access validation helper
 * Ensures users can only access data from their own tenant
 */
export function validateTenantAccess(
  context: AuthContext,
  requestedTenantId: string | null
): boolean {
  // Super admins can access all tenants
  if (context.isSuperAdmin) {
    return true
  }

  // Regular users can only access their own tenant (from JWT)
  return context.tenantId === requestedTenantId
}

/**
 * Legacy compatibility - will be removed after frontend migration
 */
export function requireAuth() {
  return withAuth
}

export function requirePermission(permission: string) {
  return withPermission.bind(null, permission)
}
