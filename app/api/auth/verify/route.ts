import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export async function GET(request: NextRequest) {
  try {
    return authController.verifyToken(request)
  } catch (error: any) {
    console.error('❌ Token verification error:', error)
    return NextResponse.json(
      createApiError('Token verification failed'),
      { status: 500 }
    )
  }
}
