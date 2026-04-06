import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { updateReportCategorySchema } from '@/lib/server/validations/report-category.schema'
import { reportCategoryController } from '@/lib/server/controllers/report-category.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const PATCH = withPermission(
  'ingredients.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      const body = await request.json()
      const validation = validateRequest(updateReportCategorySchema, body)

      if (!validation.success) {
        return NextResponse.json(createApiError('Invalid request data', validation.errors), { status: 400 })
      }

      return reportCategoryController.update(id, validation.data!, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)

export const DELETE = withPermission(
  'ingredients.delete',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params
      return reportCategoryController.delete(id, context)
    } catch {
      return NextResponse.json(createApiError('Internal server error'), { status: 500 })
    }
  }
)
