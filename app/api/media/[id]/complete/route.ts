import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { mediaController } from '@/lib/server/controllers/media.controller'
import { completeMediaUploadSchema, mediaIdParamSchema } from '@/lib/server/validations/media.schema'
import { createApiError, validateRequest } from '@/lib/server/utils/api.utils'

export const POST = withAuth(async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(mediaIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return Response.json(
      createApiError('Invalid media upload ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const body = await request.json()
  const bodyValidation = validateRequest(completeMediaUploadSchema, body)

  if (!bodyValidation.success) {
    return Response.json(
      createApiError('Invalid media upload data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return mediaController.completeUpload(paramValidation.data!.id, bodyValidation.data!, context)
})
