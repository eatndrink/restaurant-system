import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { variantController } from '@/lib/server/controllers/variant.controller'
import { createVariantSchema, variantQuerySchema } from '@/lib/server/validations/variant.schema'
import { createApiError, validateRequest, parseQueryParams } from '@/lib/server/utils/api.utils'

export const GET = withPermission('products.read', async (request: NextRequest, context) => {
  const rawParams = parseQueryParams(request)
  const validation = validateRequest(variantQuerySchema, rawParams)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid query parameters', validation.errors),
      { status: 400 }
    )
  }

  return variantController.getAll(validation.data!, context)
})

export const POST = withPermission('products.create', async (request: NextRequest, context) => {
  const json = await request.json()
  const validation = validateRequest(createVariantSchema, json)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid data', validation.errors),
      { status: 400 }
    )
  }

  return variantController.create(validation.data!, context)
})
