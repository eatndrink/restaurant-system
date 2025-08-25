import { NextRequest, NextResponse } from 'next/server'

import { requireAuth, requirePermission, type AuthContext } from './auth.middleware'

/**
 * Simple wrapper to protect API routes with authentication
 */
export function withAuth(handler: (req: NextRequest, auth: AuthContext) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    return requireAuth()(request, handler)
  }
}

/**
 * Simple wrapper to protect API routes with specific permission
 */
export function withPermission(permission: string, handler: (req: NextRequest, auth: AuthContext) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    return requirePermission(permission)(request, handler)
  }
}
