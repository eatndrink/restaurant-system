import type { NextRequest } from 'next/server'
import type { AccessTokenPayload, TokenTenantSettings, BusinessSessionStatus } from '@/lib/shared/types'

import { logger } from '@/lib/shared/utils/logger'
import { businessSessionService } from '@/lib/server/services/business-session.service'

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
  tenantId?: string | null
}

export interface AuthContext {
  userId: string
  tenantId: string | null
  tenantSettings: TokenTenantSettings | null
  permissions: string[]
  isSuperAdmin: boolean
  mustChangePassword: boolean
  user: NonNullable<AuthenticatedRequest['user']>
  accessToken: string
  openSession?: {
    id: string
    status: BusinessSessionStatus
  }
}

const passwordChangeAllowedPaths = new Set([
  '/api/auth/me',
  '/api/auth/logout',
  '/api/auth/change-pin',
  '/api/auth/change-password',
])

export async function extractAuthContext(request: NextRequest): Promise<AuthContext | null> {
  try {
    const accessToken = request.cookies.get('access-token')?.value ||
                       request.headers.get('authorization')?.substring(7)

    if (!accessToken) {
      return null
    }

    const jwt = await import('jsonwebtoken')
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET!) as AccessTokenPayload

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
      tenantSettings: payload.tenantSettings || null,
      permissions: payload.permissions,
      isSuperAdmin: payload.isSuperAdmin || false,
      mustChangePassword: payload.mustChangePassword || false,
      user: userData,
      accessToken,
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

    const pathname = new URL(request.url).pathname

    if (authContext.mustChangePassword && !passwordChangeAllowedPaths.has(pathname)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Password change required',
          code: 'PASSWORD_CHANGE_REQUIRED'
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    return handler(authenticatedRequest, authContext, ...args)
  }
}

/**
 * Middleware to require specific permission(s)
 * Accepts either a single permission string OR an array of permissions
 * - Single string: User must have that exact permission
 * - Array: User must have ANY one of the permissions (OR logic)
 */
export function withPermission<T extends any[]>(
  permission: string | string[],
  handler: (request: AuthenticatedRequest, context: AuthContext, ...args: T) => Promise<Response>
) {
  return withAuth(async (request: AuthenticatedRequest, context: AuthContext, ...args: T) => {
    // Super admin bypasses all permission checks
    if (context.isSuperAdmin) {
      return handler(request, context, ...args)
    }

    // Check if user has the required permission(s)
    const hasPermission = Array.isArray(permission)
      ? permission.some(p => context.permissions.includes(p))
      : context.permissions.includes(permission)

    if (!hasPermission) {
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

function createSessionConflictResponse(code: string, message: string): Response {
  return new Response(
    JSON.stringify({
      success: false,
      error: message,
      code,
    }),
    {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}

export function withOpenSession<T extends any[]>(
  permission: string | string[],
  handler: (request: AuthenticatedRequest, context: AuthContext, ...args: T) => Promise<Response>
) {
  return withPermission(permission, async (request: AuthenticatedRequest, context: AuthContext, ...args: T) => {
    if (!context.tenantId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Tenant context required',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    const openSession = await businessSessionService.getOpenSessionForMiddleware(context.tenantId)

    if (!openSession) {
      return createSessionConflictResponse(
        'SESSION_NOT_OPEN',
        'No current open session. Please open a session first.'
      )
    }

    context.openSession = openSession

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
