import type { NextRequest } from 'next/server'

import { NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { workflowService } from '@/lib/server/services/workflow.service'
import { createApiError, createApiResponse, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const GET = withPermission('orders.read', async (_request: NextRequest, context) => {
  try {
    if (!context.tenantId) {
      return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
    }

    const workflowConfig = await workflowService.getWorkflowConfig(context.tenantId)

    return NextResponse.json(
      createApiResponse(workflowConfig, 'Workflow configuration retrieved successfully')
    )
  } catch (error: any) {
    return NextResponse.json(
      createApiError(error),
      { status: getErrorStatusCode(error) }
    )
  }
})
