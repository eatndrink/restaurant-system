import { NextRequest, NextResponse } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { changePasswordSchema } from '@/lib/server/validations'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export const POST = withAuth(async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(changePasswordSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return authController.changePassword(context, validation.data!)
  } catch {
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
