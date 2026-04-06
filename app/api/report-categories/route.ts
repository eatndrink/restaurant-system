import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { createReportCategorySchema } from '@/lib/server/validations/report-category.schema'
import { reportCategoryController } from '@/lib/server/controllers/report-category.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('ingredients.read', async (_request: NextRequest, context) => {
  try {
    return reportCategoryController.getAll(context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})

export const POST = withPermission('ingredients.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createReportCategorySchema, body)

    if (!validation.success) {
      return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
    }

    return reportCategoryController.create(validation.data!, context)
  } catch {
    return NextResponse.json(createApiError('Internal server error'), { status: 500 })
  }
})
