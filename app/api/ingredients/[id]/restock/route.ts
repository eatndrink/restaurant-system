import { NextRequest, NextResponse } from 'next/server'

import { withOpenSession } from '@/lib/server/middleware/auth.middleware'
import { ingredientController } from '@/lib/server/controllers/ingredient.controller'
import { ingredientIdParamSchema, restockIngredientSchema } from '@/lib/server/validations/ingredient.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const POST = withOpenSession('ingredients.update', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(ingredientIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid ingredient ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const json = await request.json()
  const bodyValidation = validateRequest(restockIngredientSchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid restock data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return ingredientController.restock(paramValidation.data!.id, bodyValidation.data!, context)
})
