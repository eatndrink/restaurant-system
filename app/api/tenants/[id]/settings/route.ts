import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { tenantIdParamSchema, updateTenantSettingsSchema } from '@/lib/server/validations'
import { tenantController } from '@/lib/server/controllers/tenant.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const PATCH = withPermission('outlets.manage', async (
  request: NextRequest,
  context,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const resolvedParams = await params

    const paramValidation = validateRequest(tenantIdParamSchema, resolvedParams)

    if (!paramValidation.success) {
      return NextResponse.json(
        createApiError('Invalid tenant ID', paramValidation.errors),
        { status: 400 }
      )
    }

    const body = await request.json()
    const bodyValidation = validateRequest(updateTenantSettingsSchema, body)

    if (!bodyValidation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', bodyValidation.errors),
        { status: 400 }
      )
    }

    return tenantController.updateTenantSettings(resolvedParams.id, bodyValidation.data!, context.userId)

  } catch (error: any) {
    console.error('❌ Tenant settings PATCH route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
