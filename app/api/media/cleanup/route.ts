import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { mediaController } from '@/lib/server/controllers/media.controller'
import { AppError } from '@/lib/server/errors/app-error'
import { cleanupMediaSchema } from '@/lib/server/validations/media.schema'
import { createApiError, validateRequest } from '@/lib/server/utils/api.utils'

export const POST = withAuth(async (request: NextRequest, context) => {
  if (!context.isSuperAdmin) {
    return Response.json(createApiError(new AppError('FORBIDDEN', 'Only super admins can run media cleanup.', 403)), { status: 403 })
  }

  const body = await request.json().catch(() => ({}))
  const validation = validateRequest(cleanupMediaSchema, body)

  if (!validation.success) {
    return Response.json(
      createApiError('Invalid cleanup request', validation.errors),
      { status: 400 }
    )
  }

  return mediaController.cleanup(validation.data!, context)
})
