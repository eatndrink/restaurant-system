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

  // Determine effective tenant: assumed tenant (from JWT) takes priority over DB tenant
  const effectiveTenantId = context.tenantId || user.tenant?.id
  let tenantSettings = null
  let effectiveUser = user

  if (effectiveTenantId) {
    tenantSettings = await tenantService.getTenantSettings(effectiveTenantId)

    // Super admin with assumed tenant: override user's tenant info from JWT context
    if (context.isSuperAdmin && context.tenantId && !user.tenant) {
      const tenant = await tenantService.getTenantById(context.tenantId)
      if (tenant) {
        effectiveUser = {
          ...user,
          tenantId: tenant.id,
          tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, loginCode: tenant.loginCode },
        }
      }
    }
  }

  return Response.json(
    createApiResponse(
      {
        user: effectiveUser,
        tenantSettings,
        mustChangePassword: user.mustChangePassword,
        socketToken: context.accessToken,
      },
      'User authenticated successfully'
    )
  )
})
