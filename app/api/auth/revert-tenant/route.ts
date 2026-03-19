import { NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { authController } from '@/lib/server/controllers/auth.controller'

export const POST = withAuth(async (_request, context) => {
  try {
    return authController.revertTenant(context)
  } catch {
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
