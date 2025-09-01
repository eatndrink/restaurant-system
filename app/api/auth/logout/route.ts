import { NextRequest, NextResponse } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { authController } from '@/lib/server/controllers/auth.controller'

export async function POST(request: NextRequest) {
  try {
    return authController.logout(request)
  } catch (error: any) {
    console.error('❌ Logout error:', error)
    return NextResponse.json(
      createApiError('Logout failed'),
      { status: 500 }
    )
  }
}
