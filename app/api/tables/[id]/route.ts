import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { tableController } from '@/lib/server/controllers'
import { tableIdParamSchema, updateTableStatusSchema } from '@/lib/server/validations/table.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const GET = withPermission('tables.read', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(tableIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid table ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return tableController.getById(paramValidation.data!.id, context)
})

export const PATCH = withPermission('tables.update', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(tableIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid table ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const json = await request.json()
  const bodyValidation = validateRequest(updateTableStatusSchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid request data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return tableController.updateStatus(paramValidation.data!.id, bodyValidation.data!, context)
})
