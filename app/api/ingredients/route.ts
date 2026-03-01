import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { ingredientController } from '@/lib/server/controllers/ingredient.controller'
import { createIngredientSchema, ingredientQuerySchema } from '@/lib/server/validations/ingredient.schema'
import { createApiError, validateRequest, parseQueryParams } from '@/lib/server/utils/api.utils'

export const GET = withPermission('ingredients.read', async (request: NextRequest, context) => {
  const rawParams = parseQueryParams(request)
  const validation = validateRequest(ingredientQuerySchema, rawParams)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid query parameters', validation.errors),
      { status: 400 }
    )
  }

  return ingredientController.getAll(validation.data!, context)
})

export const POST = withPermission('ingredients.create', async (request: NextRequest, context) => {
  const json = await request.json()
  const validation = validateRequest(createIngredientSchema, json)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid data', validation.errors),
      { status: 400 }
    )
  }

  return ingredientController.create(validation.data!, context)
})
