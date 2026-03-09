import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { userService } from '@/lib/server/services/user.service'
import { tenantService } from '@/lib/server/services/tenant.service'

export const GET = withAuth(async (_request: NextRequest, context) => {
  const user = await userService.getUserById(context.userId)

  if (!user) {
    return Response.json(
      createApiError('User not found'),
      { status: 404 }
    )
  }

  // Fetch tenant settings if user has a tenant
  let tenantSettings = null
  if (user.tenant?.id) {
    tenantSettings = await tenantService.getTenantSettings(user.tenant.id)
  }

  return Response.json(
    createApiResponse(
      {
        user,
        tenantSettings,
        mustChangePassword: user.mustChangePassword,
      },
      'User authenticated successfully'
    )
  )
})
