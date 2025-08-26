import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { getAllPermissionsSchema } from '@/lib/server/validations'
import { roleController } from '@/lib/server/controllers/role.controller'

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters (empty for this endpoint)
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())
    
    const validation = validateRequest(getAllPermissionsSchema, queryParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.getAllPermissions(request)

  } catch (error: any) {
    console.error('❌ Permissions route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
