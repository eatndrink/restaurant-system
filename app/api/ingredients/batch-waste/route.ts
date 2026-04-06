import { NextRequest, NextResponse } from 'next/server'

import { withOpenSession } from '@/lib/server/middleware/auth.middleware'
import { ingredientController } from '@/lib/server/controllers/ingredient.controller'
import { batchAdjustSchema } from '@/lib/server/validations/ingredient.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const POST = withOpenSession('ingredients.waste', async (request: NextRequest, context) => {
  const json = await request.json()
  const bodyValidation = validateRequest(batchAdjustSchema, { ...json, type: 'WASTE' })

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid batch waste data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return ingredientController.batchAdjust(bodyValidation.data!, context)
})
