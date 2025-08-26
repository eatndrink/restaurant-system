import { NextRequest, NextResponse } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { TenantService } from '@/lib/server/services/tenant.service'

export const tenantController = {
  async getTenants(_request: NextRequest) {
    try {
      // Return simple active tenants list
      const tenants = await TenantService.getActiveTenants()
      return NextResponse.json(createApiResponse(tenants, 'Tenants retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting tenants:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve tenants', error.message),
        { status: 500 }
      )
    }
  }
}
