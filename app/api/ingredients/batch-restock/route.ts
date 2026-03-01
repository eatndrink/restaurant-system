import { NextRequest, NextResponse } from 'next/server'

import { withOpenSession } from '@/lib/server/middleware/auth.middleware'
import { ingredientController } from '@/lib/server/controllers/ingredient.controller'
import { batchRestockSchema } from '@/lib/server/validations/ingredient.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const POST = withOpenSession('ingredients.update', async (request: NextRequest, context) => {
  const json = await request.json()
  const bodyValidation = validateRequest(batchRestockSchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid batch restock data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return ingredientController.batchRestock(bodyValidation.data!, context)
})
