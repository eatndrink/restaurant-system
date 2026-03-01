import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { sessionController } from '@/lib/server/controllers/session.controller'
import { createApiError } from '@/lib/server/utils/api.utils'

export const POST = withPermission('ingredients.update', async (request: NextRequest, context) => {
  try {
    await request.json().catch(() => undefined)
  } catch {
    return NextResponse.json(createApiError('Invalid data'), { status: 400 })
  }

  return sessionController.close(context)
})
