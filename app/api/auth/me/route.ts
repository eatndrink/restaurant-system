import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { createApiResponse } from '@/lib/server/utils/api.utils'

/**
 * GET /api/auth/me - Get current user from httpOnly cookie
 * Used by frontend to validate authentication state
 */
export const GET = withAuth(async (request: NextRequest, context) => {
  return Response.json(
    createApiResponse(context.user, 'User authenticated successfully')
  )
})
