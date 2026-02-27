import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { inventoryLogController } from '@/lib/server/controllers/inventory-log.controller'
import { closeDaySchema } from '@/lib/server/validations/inventory-log.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const POST = withPermission('ingredients.update', async (request: NextRequest, context) => {
  const json = await request.json()
  const validation = validateRequest(closeDaySchema, json)

  if (!validation.success) {
    return NextResponse.json(
      createApiError('Invalid data', validation.errors),
      { status: 400 }
    )
  }

  return inventoryLogController.closeDay(validation.data!, context)
})
