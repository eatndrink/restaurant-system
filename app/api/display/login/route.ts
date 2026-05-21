import { NextRequest, NextResponse } from 'next/server'

import { displayLoginSchema } from '@/lib/server/validations/display.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { displayController } from '@/lib/server/controllers/display.controller'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = validateRequest(displayLoginSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return displayController.login(validation.data!)
  } catch {
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
