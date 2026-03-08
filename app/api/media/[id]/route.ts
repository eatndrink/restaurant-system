import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { mediaController } from '@/lib/server/controllers/media.controller'
import { mediaIdParamSchema } from '@/lib/server/validations/media.schema'
import { createApiError, validateRequest } from '@/lib/server/utils/api.utils'

export const DELETE = withAuth(async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const validation = validateRequest(mediaIdParamSchema, resolvedParams)

  if (!validation.success) {
    return Response.json(
      createApiError('Invalid media upload ID', validation.errors),
      { status: 400 }
    )
  }

  return mediaController.deletePendingUpload(validation.data!.id, context)
})
