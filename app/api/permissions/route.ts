import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { roleController } from '@/lib/server/controllers/role.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('permissions.read', async (_request: NextRequest, context) => {
  try {
    return roleController.getAllPermissions(context)
  } catch (error: any) {
    console.error('❌ Permissions route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
