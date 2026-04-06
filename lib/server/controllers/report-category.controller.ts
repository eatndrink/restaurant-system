import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { CreateReportCategoryInput, UpdateReportCategoryInput } from '@/lib/server/validations/report-category.schema'

import { NextResponse } from 'next/server'

import { reportCategoryService } from '@/lib/server/services/report-category.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const reportCategoryController = {
  async getAll(context: AuthContext) {
    try {
      const categories = await reportCategoryService.getAll(context.tenantId!)
      return NextResponse.json(createApiResponse(categories))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async create(data: CreateReportCategoryInput, context: AuthContext) {
    try {
      const category = await reportCategoryService.create(data, context.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Report category created'), { status: 201 })
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async update(id: string, data: UpdateReportCategoryInput, context: AuthContext) {
    try {
      const category = await reportCategoryService.update(id, data, context.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Report category updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async delete(id: string, context: AuthContext) {
    try {
      await reportCategoryService.delete(id, context.tenantId!)
      return NextResponse.json(createApiResponse(null, 'Report category deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
