import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { tenantQuerySchema, createTenantSchema } from '@/lib/server/validations'
import { tenantController } from '@/lib/server/controllers/tenant.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('outlets.manage', async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())

    const validation = validateRequest(tenantQuerySchema, queryParams)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    return tenantController.getTenants(validation.data!)

  } catch (error: any) {
    console.error('❌ Tenants GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})

export const POST = withPermission('outlets.manage', async (request: NextRequest) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createTenantSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return tenantController.createTenant(validation.data!)

  } catch (error: any) {
    console.error('❌ Tenants POST route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
