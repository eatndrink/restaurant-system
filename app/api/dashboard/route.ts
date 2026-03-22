import { NextRequest, NextResponse } from 'next/server'

import { dashboardService } from '@/lib/server/services/dashboard.service'
import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { createApiError, createApiResponse, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const GET = withPermission('dashboard.read', async (_request: NextRequest, context) => {
  try {
    if (!context.tenantId) {
      return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
    }

    const overview = await dashboardService.getOverview(
      context.tenantId,
      context.permissions,
      context.isSuperAdmin,
      context.tenantSettings
    )

    return NextResponse.json(
      createApiResponse(overview, 'Dashboard overview retrieved successfully')
    )
  } catch (error: any) {
    return NextResponse.json(
      createApiError(error),
      { status: getErrorStatusCode(error) }
    )
  }
})
