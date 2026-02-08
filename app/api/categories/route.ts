import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { categoryController } from '@/lib/server/controllers/category.controller'
import { createCategorySchema, categoryQuerySchema } from '@/lib/server/validations/category.schema'
import { createApiError, validateRequest, parseQueryParams } from '@/lib/server/utils/api.utils'

export const GET = withPermission(['products.read', 'orders.read'], async (request: NextRequest, context) => {
  const rawParams = parseQueryParams(request)
  const validation = validateRequest(categoryQuerySchema, rawParams)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid query parameters', validation.errors),
      { status: 400 }
    )
  }

  return categoryController.getAll(validation.data!, context)
})

export const POST = withPermission('products.create', async (request: NextRequest, context) => {
  const json = await request.json()
  const validation = validateRequest(createCategorySchema, json)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid data', validation.errors),
      { status: 400 }
    )
  }

  return categoryController.create(validation.data!, context)
})
