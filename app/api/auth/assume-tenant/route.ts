import { NextResponse } from 'next/server'

import { assumeTenantSchema } from '@/lib/server/validations'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { authController } from '@/lib/server/controllers/auth.controller'

export const POST = withAuth(async (request, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(assumeTenantSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return authController.assumeTenant(context, validation.data!)
  } catch {
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
