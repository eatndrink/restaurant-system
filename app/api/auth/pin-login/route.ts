import { NextRequest, NextResponse } from 'next/server'

import { loginCredentialsSchema } from '@/lib/server/validations'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateRequest(loginCredentialsSchema, body)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return authController.loginWithPin(validation.data!)

  } catch (error: any) {
    console.error('❌ PIN login route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
