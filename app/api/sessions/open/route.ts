import { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { sessionController } from '@/lib/server/controllers/session.controller'
import { createApiError, validateRequest } from '@/lib/server/utils/api.utils'
import { openSessionBodySchema } from '@/lib/server/validations/session.schema'

export const POST = withPermission('ingredients.update', async (request: NextRequest, context) => {
  const body = await request.json().catch(() => ({}))
  const validation = validateRequest(openSessionBodySchema, body)

  if (!validation.success) {
    return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
  }

  return sessionController.open(context, validation.data!)
})
