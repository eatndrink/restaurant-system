import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { tableController } from '@/lib/server/controllers/table.controller'
import { validateRequest } from '@/lib/server/utils/validation.utils'
import { createTableSchema } from '@/lib/server/validations/table.schema'
import { createApiError } from '@/lib/server/utils/api.utils'

export const GET = withPermission(['tables.read', 'orders.create'], async (request: NextRequest, context) => {
  return tableController.getAll(context)
})

export const POST = withPermission('tables.create', async (request: NextRequest, context) => {
  const json = await request.json()
  const validation = validateRequest(createTableSchema, json)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid data', validation.errors),
      { status: 400 }
    )
  }

  return tableController.create(validation.data, context)
})
