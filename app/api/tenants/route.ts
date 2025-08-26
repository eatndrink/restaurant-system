import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { basicTenantQuerySchema } from '@/lib/server/validations'
import { tenantController } from '@/lib/server/controllers/tenant.controller'

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())
    
    const validation = validateRequest(basicTenantQuerySchema, queryParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return tenantController.getTenants(request)

  } catch (error: any) {
    console.error('❌ Tenants route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
