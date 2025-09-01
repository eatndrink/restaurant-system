import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export async function POST(request: NextRequest) {
  try {
    return authController.refreshToken(request)
  } catch (error: any) {
    console.error('❌ Token refresh error:', error)
    return NextResponse.json(
      createApiError('Token refresh failed'),
      { status: 500 }
    )
  }
}
