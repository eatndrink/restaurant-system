import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { mediaController } from '@/lib/server/controllers/media.controller'
import { mediaSignatureSchema } from '@/lib/server/validations/media.schema'
import { createApiError, validateRequest } from '@/lib/server/utils/api.utils'

export const POST = withAuth(async (request: NextRequest, context) => {
  const body = await request.json()
  const validation = validateRequest(mediaSignatureSchema, body)

  if (!validation.success) {
    return Response.json(
      createApiError('Invalid signature request', validation.errors),
      { status: 400 }
    )
  }

  return mediaController.signUpload(validation.data!.paramsToSign, context)
})
