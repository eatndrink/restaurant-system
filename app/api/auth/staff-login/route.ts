import { NextRequest, NextResponse } from 'next/server'

import { staffLoginSchema } from '@/lib/server/validations'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = validateRequest(staffLoginSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return authController.loginStaff(validation.data!)
  } catch {
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
