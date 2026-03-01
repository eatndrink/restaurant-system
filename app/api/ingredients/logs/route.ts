import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { inventoryLogController } from '@/lib/server/controllers/inventory-log.controller'
import { inventoryLogsQuerySchema } from '@/lib/server/validations/inventory-log.schema'
import { createApiError, validateRequest, parseQueryParams } from '@/lib/server/utils/api.utils'

export const GET = withPermission('ingredients.read', async (request: NextRequest, context) => {
  const rawParams = parseQueryParams(request)
  const validation = validateRequest(inventoryLogsQuerySchema, rawParams)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid query parameters', validation.errors),
      { status: 400 }
    )
  }

  return inventoryLogController.getLogs(validation.data!, context)
})
